---
title: "Replacing Two Legacy Systems with a Single Python Service"
date: "2026-04-02"
excerpt: "For years, the Mississippi Department of Archives and History relied on two separate systems to track changes on the preservation storage array: a bash script (`pres-audit.sh`) that logged file changes, and a multi-server ZFS snapshot pipeline (`pres_snap`) that involved TrueNAS cron jobs, a Redis queue, and a dedicated Ubuntu processing server. They worked, mostly, but the complexity was becoming a liability. When something broke, debugging meant jumping between three different machines and piecing together what happened."
image: "posts/01KMZHTMSMQAP5839RANGNGJZT.png"
tags: ["postgresql", "python"]
draft: false
---
## The Problem

The preservation array at MDAH holds irreplaceable digitized historical documents, photographs, government records, and audiovisual materials mounted over NFS. We need to know exactly what changed, when, and maintain a durable audit trail. The old setup technically did this, but:

- The bash script just appended to a log file with no structured data
- The snapshot pipeline required coordinating three servers and two queues
- When the Redis queue backed up or the processor crashed, events were silently lost
- Nobody wanted to touch any of it

## The Architecture

Preservation Monitor is a single systemd-managed Python service that does everything the two old systems did. The core pipeline looks like this:

```python
# The event pipeline: inotifywait -> correlator -> audit log + database
def run(self):
    """Main event loop using select() for non-blocking reads."""
    self.watcher.start()
    self.last_flush = time.monotonic()

    while self.running:
        if not self.watcher.is_alive():
            self._flush_all()
            time.sleep(restart_delay)
            self.watcher.start()
            continue

        ready, _, _ = select.select([self.watcher.fileno()], [], [], 1.0)

        if ready:
            line = self.watcher.readline()
            raw_event = self.watcher.parse_line(line)

            # Write to audit log immediately - never lose an event
            self.audit_log.write_raw(raw_event)

            # Correlate MOVED_FROM/MOVED_TO pairs into single renames
            processed = self.correlator.process(raw_event)
            if processed:
                self.buffer.append(processed)

        if self._should_flush():
            self._flush_to_db()
```

The service spawns `inotifywait` as a subprocess watching the entire preservation tree recursively. Events stream in through stdout, get parsed, and flow through the pipeline. Every raw event is written to a daily audit log immediately, so even if the database is completely down, we never lose a record.

## Move Correlation

One of the trickier parts was handling file renames. `inotifywait` doesn't emit a single "renamed" event. Instead, it fires `MOVED_FROM` followed by `MOVED_TO` as two separate lines. If you just record them individually, your audit trail shows a confusing delete-then-create instead of a rename.

The `MoveCorrelator` solves this by holding a pending `MOVED_FROM` event for a short window. If a `MOVED_TO` follows, they get combined into a single `MOVE` event with both the old and new paths:

```python
class MoveCorrelator:
    """Correlate MOVED_FROM/MOVED_TO pairs into single MOVE events."""

    def __init__(self, timeout: float = 2.0):
        self.timeout = timeout
        self._pending: Optional[FileEvent] = None

    def process(self, event: FileEvent) -> Optional[FileEvent]:
        if event.event_type == "MOVED_FROM":
            flushed = self._flush_pending()
            self._pending = event
            self._pending_time = time.monotonic()
            return flushed

        if event.event_type == "MOVED_TO":
            if self._pending:
                # Correlate: combine into a MOVE event
                move_event = FileEvent(
                    event_type="MOVE",
                    file_path=event.file_path,
                    timestamp=event.timestamp,
                    old_path=self._pending.file_path,
                )
                move_event.stat_file()
                self._pending = None
                return move_event
            else:
                # MOVED_TO without MOVED_FROM - treat as CREATE
                event.event_type = "CREATE"
                event.stat_file()
                return event
```

If the `MOVED_TO` never comes (file moved outside the watched tree), the timeout expires and the orphaned `MOVED_FROM` becomes a `DELETE`. Clean and deterministic.

## Database Resilience

The service writes to a PostgreSQL database, but the NFS mount and the database server are on different machines. Network hiccups happen. The original snapshot pipeline would just lose events during outages. Preservation Monitor handles this differently:

- Events are always written to the daily audit log first, regardless of database state
- Database writes are buffered and batched (up to 100 events or every 5 seconds)
- If the database is unreachable, the buffer grows in memory and the service retries every 30 seconds
- A replay mode can re-process audit log files to backfill the database after extended outages

The audit log files are the source of truth. The database is a queryable index over them.

## The Originals Table

Beyond just tracking changes, Preservation Monitor maintains a live inventory of every file on the array in an `originals` table. Creates trigger upserts, deletes remove rows, and renames update paths in place. A separate reconcile mode can do a full filesystem walk to rebuild this table from scratch if needed, which is invaluable for disaster recovery planning.

## What We Replaced

| Before | After |
|--------|-------|
| Bash script + cron on the NAS | Single Python service on one server |
| ZFS snapshot pipeline across 3 servers | Direct inotifywait event stream |
| Redis queue for event transport | In-memory buffer with audit log backup |
| No structured data, just log files | PostgreSQL with queryable change history |
| Silent failures when Redis backed up | Automatic retry with audit log replay |

## Lessons Learned

**Separate your transactions carefully.** The first version of this service ran `record_changes()` and `sync_originals()` as if they were a single operation. When `sync_originals` failed (a NOT NULL constraint on a file that had disappeared before we could stat it over NFS), the exception prevented the buffer from clearing, but the `record_changes` INSERT had already committed. Every 30-second retry re-inserted the entire buffer. The `file_changes` table grew to 27GB in a matter of days before we caught it. The fix was straightforward: treat the audit insert and the inventory sync as independent operations. If the inventory update fails, log it and move on. The audit data is already safely committed.

**NFS and stat() don't always agree.** When a file is created and quickly deleted (or is a transient temp file), `stat_file()` can fail by the time we get to it. The code now gracefully handles NULL size and inode values rather than letting them cascade into a database constraint violation.

**Simpler is more reliable.** Three servers, two queues, and a cron job turned out to be harder to maintain than a single Python process reading lines from stdout. The new system has fewer moving parts, fewer failure modes, and when something does go wrong, there's one log file on one machine to check.

---

*Preservation Monitor is running in production at the Mississippi Department of Archives and History, quietly watching over Mississippi's digitized historical record.*
