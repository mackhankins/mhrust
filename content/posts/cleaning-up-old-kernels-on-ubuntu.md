---
title: "Cleaning Up Old Kernels on Ubuntu"
date: "2026-04-23"
excerpt: "A simple bash script to safely remove old kernels on Ubuntu when apt autoremove doesn't get the job done."
image: "posts/01KN09HXZV3ZH63KGCQMMHZ03X.jpg"
tags: ["bash", "sysadmin", "ubuntu"]
draft: false
---
If you've been running an Ubuntu server for a while, you've probably noticed `/boot` filling up with old kernel images. Ubuntu installs new kernels with each update but doesn't always clean up the old ones.

## Why Not Just Use `apt autoremove`?

The official answer is `sudo apt autoremove --purge`. In practice, it often leaves old kernels behind. This happens because:

- **Manually installed kernels** — if a kernel was installed via `apt install linux-image-*`, apt considers it explicitly requested and won't auto-remove it.
- **Stale autoremoval config** — Ubuntu maintains a protection list in `/etc/apt/apt.conf.d/01autoremove-kernels` that can get out of sync after partial upgrades or version pinning.
- **Held or pinned packages** — anything marked `hold` or pinned in apt preferences is excluded from autoremoval, even if it's no longer needed.

When `autoremove` isn't cutting it, a targeted script can take care of the rest.

## The Script

```bash
#!/bin/bash
# Remove old kernels on Ubuntu/Debian systems
# Run without arguments for a dry run
# Run with "exec" argument to actually remove old kernels
# Example: sudo ./remove-old-kernels.sh exec

set -euo pipefail

# Ensure we're running on a Debian-based system
if ! command -v dpkg &>/dev/null; then
    echo "Error: This script requires dpkg (Debian/Ubuntu systems only)."
    exit 1
fi

CURRENT_KERNEL=$(uname -r)
CURRENT_VERSION=$(echo "$CURRENT_KERNEL" | sed 's/-[a-z].*$//')
echo "Currently running kernel: $CURRENT_KERNEL"

# Get only installed (ii) kernel-related packages, excluding the running kernel
# and meta-packages (linux-image-generic, linux-headers-generic, etc.)
OLD_KERNELS=$(
    dpkg --list |
        awk '/^ii\s+(linux-image|linux-headers|linux-modules)/ { print $2 }' |
        grep -v "$CURRENT_VERSION" |
        grep -E '[0-9]+\.[0-9]+\.[0-9]+' || true
)

if [ -z "$OLD_KERNELS" ]; then
    echo "No old kernels found to remove."
    exit 0
fi

echo ""
echo "Old kernels to be removed:"
echo "$OLD_KERNELS"
echo ""

if [ "${1:-}" == "exec" ]; then
    if [ "$EUID" -ne 0 ]; then
        echo "Error: Must run as root. Use: sudo $0 exec"
        exit 1
    fi
    apt purge -y $OLD_KERNELS
    echo ""
    echo "Done. Running 'update-grub' to refresh boot menu..."
    update-grub
    echo "Old kernels removed successfully."
else
    echo "Dry run complete. To remove these kernels, run:"
    echo "  sudo $0 exec"
fi
```

## How It Works

The script has two modes: a **dry run** (default) that shows what would be removed, and an **exec** mode that actually purges the packages.

**Finding old kernels:**

```bash
dpkg --list |
    awk '/^ii\s+(linux-image|linux-headers|linux-modules)/ { print $2 }' |
    grep -v "$CURRENT_VERSION" |
    grep -E '[0-9]+\.[0-9]+\.[0-9]+'
```

This pipeline does a few important things:

1. `awk '/^ii/'` — only matches **installed** packages. `dpkg --list` also shows removed and half-configured packages; we don't want those.
2. `grep -v "$CURRENT_VERSION"` — excludes anything matching the running kernel's base version (e.g., `6.8.0-106`). This protects both the flavor-specific packages like `linux-image-6.8.0-106-generic` and the common packages like `linux-headers-6.8.0-106` that the running kernel depends on.
3. `grep -E '[0-9]+\.[0-9]+\.[0-9]+'` — only matches versioned packages. This is the key safety measure: it excludes meta-packages like `linux-image-generic` and `linux-headers-generic`. Removing those would break future kernel updates via `apt upgrade`.

After purging, the script runs `update-grub` to refresh the boot menu so removed kernels no longer appear at startup.

## Usage

First, do a dry run to review what will be removed:

```bash
sudo bash remove-old-kernels.sh
```

Example output:

```
Currently running kernel: 6.8.0-106-generic

Old kernels to be removed:
linux-headers-6.8.0-101
linux-headers-6.8.0-101-generic
linux-image-6.8.0-101-generic
linux-modules-6.8.0-101-generic
linux-modules-extra-6.8.0-101-generic
```

If the list looks right, run it for real:

```bash
sudo bash remove-old-kernels.sh exec
```

## Things to Keep in Mind

- **Always do the dry run first.** Review the package list before removing anything.
- **This is for Ubuntu/Debian only.** Fedora, Arch, and others handle kernel packaging differently.
- **Try `apt autoremove --purge` first.** Use this script for what autoremove misses.
- Tested on **Ubuntu 24.04 LTS** with kernel `6.8.0-106-generic`.
