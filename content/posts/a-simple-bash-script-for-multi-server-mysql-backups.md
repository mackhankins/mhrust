---
title: "A Simple Bash Script for Multi-Server MySQL Backups"
date: "2026-04-14"
excerpt: "A Bash script that automates MySQL backups across multiple servers using mysqldump, with daily and monthly snapshots, JSON configuration, retention cleanup, and simple restore workflows."
image: "posts/01KP5YD26KCS29DT2A0ADRQ7GA.jpg"
tags: ["backups", "bash", "mysql", "sysadmin"]
draft: false
---
# MySQL Backup Script

A Bash script that automates MySQL database backups across multiple servers using `mysqldump`. It reads server credentials from a JSON config file, backs up all non-system databases, organizes backups into daily and monthly directories, and enforces a configurable retention policy.

## Requirements

- `jq` - JSON processor
- `mysql-client` - MySQL client tools (`mysql` and `mysqldump`)

## Setup

### 1. Configure the Script

Copy the example config and fill in your server details:

```bash
cp config.example.json config.json
```

Edit `config.json` with your servers:

```json
{
    "backup_dir": "/backups/mysql",
    "retention_days": 7,
    "servers": [
        {
            "host": "db1.example.internal",
            "login_path": "db1-backup"
        }
    ]
}
```

> Credentials are not stored in `config.json`. They live in an encrypted `~/.mylogin.cnf` file managed by `mysql_config_editor` (see step 2).

> `login_path` is the name of the credential entry in `.mylogin.cnf`. If omitted, the script falls back to using `host` as the login-path name.

### 2. The script
create `mysql_backup.sh`
```bash
#!/bin/bash

set -e

# Check if jq is installed
if ! command -v jq &> /dev/null; then
    echo "jq is required but not installed. Please install jq to use this script."
    exit 1
fi

# Check if mysqldump is installed
if ! command -v mysqldump &> /dev/null; then
    echo "mysqldump is required but not installed. Please install mysql-client to use this script."
    exit 1
fi

# Get the directory of the script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Set the config file path relative to the script directory
CONFIG_FILE="${SCRIPT_DIR}/config.json"

# Function to read configuration and check backup directory
read_config_and_check_dir() {
    if [ ! -f "$CONFIG_FILE" ]; then
        echo "Configuration file not found: $CONFIG_FILE"
        exit 1
    fi

    BACKUP_DIR=$(jq -r '.backup_dir' "$CONFIG_FILE")
    RETENTION_DAYS=$(jq -r '.retention_days' "$CONFIG_FILE")

    # Check if backup directory exists, create if it doesn't
    if [ ! -d "$BACKUP_DIR" ]; then
        echo "Backup directory does not exist. Creating: $BACKUP_DIR"
        mkdir -p "$BACKUP_DIR"
        if [ $? -ne 0 ]; then
            echo "Failed to create backup directory. Please check permissions and path."
            exit 1
        fi
    fi

    echo "Using backup directory: $BACKUP_DIR"
}

# Function to create backup
create_backup() {
    local HOST=$1
    local LOGIN_PATH=$2
    local DB=$3
    local BACKUP_PATH="$BACKUP_DIR/$HOST/$DB"

    mkdir -p "$BACKUP_PATH/daily"
    mkdir -p "$BACKUP_PATH/monthly"

    echo "Backing up database: $DB"
    mysqldump --login-path="$LOGIN_PATH" --single-transaction --routines --triggers "$DB" > "$BACKUP_PATH/daily/$DB-$DATE.sql"

    # Create monthly backup on the 1st of each month
    if [ "$(date +%d)" = "01" ]; then
        cp "$BACKUP_PATH/daily/$DB-$DATE.sql" "$BACKUP_PATH/monthly/$DB-$MONTH.sql"
    fi
}

# Function to remove old backups
cleanup_old_backups() {
    local HOST=$1
    local DB=$2
    local BACKUP_PATH="$BACKUP_DIR/$HOST/$DB/daily"

    find "$BACKUP_PATH" -name "*.sql" -type f -mtime +$RETENTION_DAYS -delete
}

# Function to list databases
list_databases() {
    local LOGIN_PATH=$1

    echo "Attempting to list databases using login-path $LOGIN_PATH" >&2
    mysql --login-path="$LOGIN_PATH" -N -e "SHOW DATABASES;" 2>/dev/null | grep -Ev "^(information_schema|performance_schema|mysql|sys)$"
}

# Main backup process
main() {
    read_config_and_check_dir

    DATE=$(date +"%Y-%m-%d")
    MONTH=$(date +"%Y-%m")

    echo "Starting backup process..."

    jq -c '.servers[]' "$CONFIG_FILE" | while read -r server; do
        HOST=$(echo $server | jq -r '.host')
        LOGIN_PATH=$(echo $server | jq -r '.login_path // .host')

        echo "Backing up server: $HOST (login-path: $LOGIN_PATH)"

        # Get list of databases
        echo "Listing databases..."
        DATABASES=$(list_databases "$LOGIN_PATH")

        if [ -z "$DATABASES" ]; then
            echo "No databases found or unable to list databases on $HOST. Check your login-path and permissions."
            continue
        fi

        echo "Databases found:"
        echo "$DATABASES"

        echo "$DATABASES" | while read -r DB; do
            create_backup "$HOST" "$LOGIN_PATH" "$DB"
            cleanup_old_backups "$HOST" "$DB"
        done
    done

    echo "Backup process completed."
}

main
```

### 3. Store Credentials with `mysql_config_editor`

Since the cron job runs as root, credentials must live in root's home (`/root/.mylogin.cnf`). For each server in `config.json`, create a matching login-path:

```bash
sudo mysql_config_editor set --login-path=db1-backup --host=db1.example.internal --user=backups --password
```

You'll be prompted for the password, which is then stored in `/root/.mylogin.cnf` (obfuscated, mode `0600`).

Verify entries:

```bash
sudo mysql_config_editor print --all
```

Remove an entry if needed:

```bash
sudo mysql_config_editor remove --login-path=db1-backup
```

Test a connection:

```bash
sudo mysql --login-path=db1-backup -e "SHOW DATABASES;"
```

### 4. Create a MySQL Backup User on the Remote Server

Connect to MySQL on the database server:

```bash
mysql -u root -p
```

Create the backup user. Replace `198.51.100.25` with the IP of the server running this script, or use `%` to allow connections from any host:

```sql
CREATE USER 'backups'@'198.51.100.25' IDENTIFIED BY 'strong_password_here';

GRANT SELECT, LOCK TABLES, SHOW VIEW, EVENT, TRIGGER, PROCESS ON *.* TO 'backups'@'198.51.100.25';

FLUSH PRIVILEGES;
```

> `PROCESS` must be granted globally (`*.*`) and is required to avoid tablespace errors during `mysqldump`.

Verify the user was created:

```sql
SELECT user, host FROM mysql.user WHERE user = 'backups';
```

**If you need to fix the host IP after creation:**

```sql
RENAME USER 'backups'@'wrong_host' TO 'backups'@'198.51.100.25';
FLUSH PRIVILEGES;
```

### 5. Ensure MySQL Accepts Remote Connections

On the database server, check the bind address:

```bash
sudo grep -E "bind.address|bind-address" /etc/mysql/mysql.conf.d/mysqld.cnf
```

If it shows `127.0.0.1`, change it to listen on the network:

```ini
bind-address = 0.0.0.0
```

Restart MySQL:

```bash
sudo systemctl restart mysql
```

### 6. Open the Firewall

Allow the backup server to reach MySQL:

```bash
sudo ufw allow from 198.51.100.25 to any port 3306
```

> Avoid opening port 3306 to the world. Lock it to specific source IPs.

### 7. Make the Script Executable and Run

```bash
chmod +x mysql_backup.sh
sudo ./mysql_backup.sh
```

> Must run as root — `/root/.mylogin.cnf` is only readable by root, and cron runs backups as root too.

## Cron Job

Run backups daily at 2 AM:

```bash
sudo crontab -e
```

```text
0 2 * * * /path/to/mysqlbackup/mysql_backup.sh
```

## Backup Structure

```text
backup_dir/
└── hostname/
    └── database_name/
        ├── daily/
        │   └── database_name-YYYY-MM-DD.sql
        └── monthly/
            └── database_name-YYYY-MM.sql
```

- **Daily backups** are created on every run.
- **Monthly backups** are created on the 1st of each month.
- Daily backups older than the configured `retention_days` are automatically deleted.

## Excluded Databases

The following system databases are automatically excluded:

- `information_schema`
- `performance_schema`
- `mysql`
- `sys`

## Required MySQL Privileges

| Privilege | Scope | Purpose |
|-----------|-------|---------|
| `SELECT` | `*.*` | Read table data |
| `LOCK TABLES` | `*.*` | Consistent backups |
| `SHOW VIEW` | `*.*` | Back up views |
| `EVENT` | `*.*` | Back up events |
| `TRIGGER` | `*.*` | Back up triggers |
| `PROCESS` | `*.*` | Dump tablespace info |

## Restoring a Backup

To restore a dump using a configured login-path:

```bash
mysql --login-path=db1-backup < /path/to/backup.sql
```

Because the dump is created with `--databases`, it includes the `CREATE DATABASE` and `USE` statements needed to recreate and select the database during restore.

To restore with a different host or user:

```bash
mysql -h db1.example.internal -u your-user -p < /path/to/backup.sql
```

## Notes

A few practical details worth calling out:

- `--single-transaction` works best for InnoDB tables and avoids locking during most backups.
- This script writes plain `.sql` dumps, which keeps restores simple.
- If storage becomes a concern, piping the output through `gzip` is an easy next step.

It’s not fancy, but it’s easy to understand, easy to schedule, and easy to extend.
