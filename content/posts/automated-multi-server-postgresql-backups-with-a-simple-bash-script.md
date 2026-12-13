---
title: "Automated Multi-Server PostgreSQL Backups with a Simple Bash Script"
date: "2026-04-09"
excerpt: "A JSON-configured Bash script that backs up every database on every PostgreSQL server you own, with daily/monthly rotation and automatic retention cleanup."
image: "posts/01KN08Q0PNJ5DFQD70177XF55D.png"
tags: ["backups", "bash", "postgresql", "sysadmin"]
draft: false
---
I needed a way to back up PostgreSQL databases across multiple servers without installing anything heavy. The requirements were simple:

- Back up every non-system database on each server
- Organize backups by server and database name
- Keep daily backups with configurable retention
- Create monthly snapshots on the 1st
- Drive the whole thing from a single JSON config file

Here's what I ended up with.

---

## Requirements

- `bash`
- `jq` — for parsing the JSON configuration
- `pg_dump` / `psql` — PostgreSQL client tools

---

## The Config File

Create a `config.json` in the same directory as the script. It defines where to store backups, how long to keep them, and which servers to hit:

```json
{
    "backup_dir": "/backups/postgres",
    "retention_days": 7,
    "servers": [
        {
            "host": "db-primary.local",
            "user": "backup_user"
        },
        {
            "host": "db-replica.local",
            "user": "backup_user"
        }
    ]
}
```

Add as many servers as you need. The script iterates through all of them. Passwords are not stored here — they're managed via `.pgpass` (more on that below).

---

## The Script

Create `postgres_backup.sh`:

```bash
#!/bin/bash

set -e

# Check for jq dependency
if ! command -v jq &> /dev/null; then
    echo "jq is required but not installed."
    exit 1
fi

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
CONFIG_FILE="${SCRIPT_DIR}/config.json"

read_config_and_check_dir() {
    if [ ! -f "$CONFIG_FILE" ]; then
        echo "Configuration file not found: $CONFIG_FILE"
        exit 1
    fi

    BACKUP_DIR=$(jq -r '.backup_dir' "$CONFIG_FILE")
    RETENTION_DAYS=$(jq -r '.retention_days' "$CONFIG_FILE")

    if [ ! -d "$BACKUP_DIR" ]; then
        echo "Creating backup directory: $BACKUP_DIR"
        mkdir -p "$BACKUP_DIR"
        if [ $? -ne 0 ]; then
            echo "Failed to create backup directory."
            exit 1
        fi
    fi

    echo "Using backup directory: $BACKUP_DIR"
}

create_backup() {
    local HOST=$1
    local USER=$2
    local DB=$3
    local BACKUP_PATH="$BACKUP_DIR/$HOST/$DB"

    mkdir -p "$BACKUP_PATH/daily"
    mkdir -p "$BACKUP_PATH/monthly"

    echo "Backing up database: $DB"
    pg_dump -h $HOST -U $USER \
        -d "$DB" -F c -f "$BACKUP_PATH/daily/$DB-$DATE.dump"

    # Monthly snapshot on the 1st
    if [ "$(date +%d)" = "01" ]; then
        cp "$BACKUP_PATH/daily/$DB-$DATE.dump" \
           "$BACKUP_PATH/monthly/$DB-$MONTH.dump"
    fi
}

cleanup_old_backups() {
    local HOST=$1
    local DB=$2
    local BACKUP_PATH="$BACKUP_DIR/$HOST/$DB/daily"

    find "$BACKUP_PATH" -name "*.dump" -type f \
        -mtime +$RETENTION_DAYS -delete
}

list_databases() {
    local HOST=$1
    local USER=$2

    psql -h "$HOST" -U "$USER" -d "postgres" \
        -t -c "SELECT datname FROM pg_database
                WHERE datistemplate = false
                AND datname != 'postgres';" \
        | grep -v '^$' | sed 's/^ *//g'
}

main() {
    read_config_and_check_dir

    DATE=$(date +"%Y-%m-%d")
    MONTH=$(date +"%Y-%m")

    echo "Starting backup process..."

    jq -c '.servers[]' "$CONFIG_FILE" | while read -r server; do
        HOST=$(echo $server | jq -r '.host')
        USER=$(echo $server | jq -r '.user')

        echo "Backing up server: $HOST"

        DATABASES=$(list_databases "$HOST" "$USER")

        if [ -z "$DATABASES" ]; then
            echo "No databases found on $HOST. Skipping."
            continue
        fi

        echo "Databases found:"
        echo "$DATABASES"

        echo "$DATABASES" | while read -r DB; do
            create_backup "$HOST" "$USER" "$DB"
            cleanup_old_backups "$HOST" "$DB"
        done
    done

    echo "Backup process completed."
}

main
```

---

## Setting It Up

**1. Set up `.pgpass` for password-free authentication**

Since the cron job runs as root, the file needs to live at `/root/.pgpass`:

```bash
sudo touch /root/.pgpass
sudo chmod 600 /root/.pgpass
sudo nano /root/.pgpass
```

Add one line per server using the format `hostname:port:database:username:password`. Use `*` for the database field to match all databases on that server:

```
localhost:5432:*:local_pg_user:your_password
db-replica.local:5432:*:backup_user:your_password
```

**2. Make the script executable and do a test run**

```bash
chmod +x postgres_backup.sh
sudo ./postgres_backup.sh
```

---

## Directory Structure

After a few days of running, your backup directory looks like this:

```
/backups/postgres/
├── db-primary.local/
│   ├── myapp/
│   │   ├── daily/
│   │   │   ├── myapp-2026-03-28.dump
│   │   │   ├── myapp-2026-03-29.dump
│   │   │   └── myapp-2026-03-30.dump
│   │   └── monthly/
│   │       └── myapp-2026-03.dump
│   └── analytics/
│       ├── daily/
│       └── monthly/
└── db-replica.local/
    └── ...
```

Each server gets its own directory, each database gets `daily/` and `monthly/` subdirectories, and retention cleanup only touches `daily/`.

---

## Setting Up the Cron Job

Add it to root's crontab to run daily at 2 AM:

```bash
sudo crontab -e
```

```
0 2 * * * /path/to/postgres_backup.sh
```

---

## How It Works

1. **Reads** `config.json` for backup directory, retention policy, and server list
2. **Connects** to each server and queries `pg_database` for all non-system databases
3. **Dumps** each database using `pg_dump` in custom format (`-F c`) — the most flexible format for restores
4. **Copies** the daily dump to the monthly directory on the 1st of each month
5. **Cleans up** daily dumps older than the configured retention period

### Why Custom Format?

The `-F c` flag produces a custom-format archive that supports:

- Selective restore (individual tables, schemas)
- Parallel restore with `pg_restore -j`
- Compression built-in (no need to pipe through gzip)

### Restoring a Backup

```bash
# Full database restore
pg_restore -h localhost -U postgres -d myapp \
    /backups/postgres/db-primary.local/myapp/daily/myapp-2026-03-30.dump

# Restore a single table
pg_restore -h localhost -U postgres -d myapp \
    -t users \
    /backups/postgres/db-primary.local/myapp/daily/myapp-2026-03-30.dump
```

---

## Limitations and Improvements

This is intentionally simple. A few things to consider:

- **Credentials via `.pgpass`** — Much better than passwords in a config file, but make sure the file is `chmod 600` and owned by the user running the script.
- **No encryption at rest** — The dumps sit unencrypted on disk. Pipe through `gpg` or store them on an encrypted volume if needed.
- **No alerting** — If the cron job fails silently, you won't know. Pipe output to a log file and monitor it, or wrap the script in something that sends notifications on failure.
- **Sequential execution** — Servers are backed up one at a time. For a large fleet, you could parallelize with `xargs` or GNU `parallel`.

For my use case — a handful of servers with modest databases — this has been running reliably for over a year without any changes.
