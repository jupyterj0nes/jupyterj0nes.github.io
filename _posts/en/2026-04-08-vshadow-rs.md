---
layout: post
title: "vshadow-rs: Pure Rust VSS Parser for Forensic Images"
date: 2026-04-08 10:00:00 +0100
category: tools
section: common
order: 10
lang: en
ref: tool-vshadow
tags: [vshadow, vss, shadow-copy, forensics, dfir, rust, tools]
description: "Pure Rust parser for Windows Volume Shadow Copy (VSS) snapshots. Identify, timeline and recover files from VSS stores in E01 and dd forensic images, cross-platform."
comments: true
---

![vshadow-rs logo](/assets/images/vshadow-rs-logo.png){: style="display:block; margin: 0 auto 2rem; max-width: 100%; width: 400px;" loading="lazy"}

## The problem

A Volume Shadow Copy (VSS) is a snapshot Windows keeps of a volume at a given moment. It is what sits behind restore points and a file's "previous versions". Each snapshot is also called a *store*.

Attackers clear Windows event logs. If there are Volume Shadow Copies on the disk, the old logs are still inside them, as they were on the day each snapshot was taken. The hard part is getting to them with the tools that exist:

| Tool | Limitation |
|------|-----------|
| vshadowmount | Requires FUSE, Linux only |
| EVTXECmd --vss | Requires the Windows VSS COM API, live systems only |
| Both | Cannot read from E01 forensic images directly |

## What vshadow-rs is

It is a library and a command-line tool, written in pure Rust, that read the VSS on-disk format directly from E01, raw/dd, partition images or mounted volumes. It uses no Windows APIs and has no C dependencies, and it runs on Windows, Linux and macOS.

The logo is [Ferris](https://rustacean.net/) (the Rust crab) wearing a miner's helmet. It is a nod to the coal miners of [Leon, Spain](https://en.wikipedia.org/wiki/Province_of_Le%C3%B3n), who dug through layers of darkness to bring what was hidden to the surface.

- Repository: [github.com/jupyterj0nes/vshadow-rs](https://github.com/jupyterj0nes/vshadow-rs)
- Crate: [crates.io/crates/vshadow](https://crates.io/crates/vshadow)
- License: AGPL-3.0

---

## What it does

| Feature | Description |
|---------|-------------|
| Inspect VSS stores | Lists all shadow copy snapshots with GUIDs, creation times and delta sizes |
| List files | Browses NTFS directories inside any VSS store or the live volume |
| Delta detection | Compares VSS snapshots against the live volume to find deleted and changed files |
| MACB timelines | Generates forensic timelines from the delta with full NTFS timestamp precision |
| Extract files | Writes files from VSS stores to disk, for example deleted event logs |
| E01 support | Reads directly from Expert Witness Format images, no ewfmount needed |
| Mounted volumes | Reads directly from drive letters (`C:`), block devices (`/dev/sda2`) or mount points (`/mnt/evidence`), with no need to image the disk first |
| Auto partition detection | Finds NTFS partitions on its own via GPT and MBR partition tables |
| Cross-platform | Windows, Linux and macOS, as a single binary with zero dependencies |
| Library and CLI | Works as a Rust crate or as a standalone command-line tool |

---

## Install

### Download the pre-built binary (recommended)

> You do not need a Rust toolchain: download the binary and run it.

| Platform | Download |
|----------|----------|
| Windows | [`vshadow-rs-windows.exe`](https://github.com/jupyterj0nes/vshadow-rs/releases/latest) |
| Linux | [`vshadow-rs-linux`](https://github.com/jupyterj0nes/vshadow-rs/releases/latest) |
| macOS | [`vshadow-rs-macos`](https://github.com/jupyterj0nes/vshadow-rs/releases/latest) |

Go to [Releases](https://github.com/jupyterj0nes/vshadow-rs/releases) and download the binary for your platform.

### Build from source (alternative)

```bash
cargo install vshadow
```

`cargo install` downloads the crate published on crates.io and compiles it on your machine, so you need Rust installed. The crate is called `vshadow`; the program it installs is called `vshadow-rs`.

---

## Command-line usage

All commands accept forensic images (E01, dd/raw) and also mounted volumes or disks: drive letters on Windows, `/dev/` devices or mount points on Linux and macOS.

### Inspect: find VSS stores

```bash
# From forensic image
vshadow-rs info -f evidence.E01

# From mounted volume (Windows — requires Administrator)
vshadow-rs info -f C:

# From block device (Linux — requires root)
sudo vshadow-rs info -f /dev/sda2
sudo vshadow-rs info -f /mnt/evidence
```

<img src="/assets/images/vshadow-rs-volume.png" alt="vshadow-rs reading from mounted volume C:" width="700" loading="lazy">

### List: browse files in a VSS store or live volume

```bash
# Live volume
vshadow-rs list -f evidence.E01 --live -p "Windows/System32/winevt/Logs"

# VSS store 0
vshadow-rs list -f evidence.E01 -s 0 -p "Windows/System32/winevt/Logs"
```

`-s` is the index of the VSS store, starting at 0. Run `info` first to see which stores there are. `-s 0` is the first one.

### List-delta: find what changed between VSS and live volume

This command compares the snapshot filesystem against the live volume and shows only the files that were deleted or changed.

```bash
# Show delta for all VSS stores
vshadow-rs list-delta -f evidence.E01

# Focus on event logs only
vshadow-rs list-delta -f evidence.E01 -p "Windows/System32/winevt/Logs"

# Export delta to CSV
vshadow-rs list-delta -f evidence.E01 -o delta.csv
```

<img src="/assets/images/vshadow-rs-list-delta.png" alt="vshadow-rs list-delta output" width="700" loading="lazy">

For each changed file the output puts its size on the live volume next to its size in the VSS store, so a log that has been cleared shows up straight away.

### Extract: recover files from VSS stores

```bash
vshadow-rs extract -f evidence.E01 -s 0 -p "Windows/System32/winevt/Logs" -o ./recovered/
```

### Timeline: generate MACB timeline from VSS delta

Generates a full MACB (Modified, Accessed, Changed, Born) timeline CSV from the delta, that is, only from files that exist in VSS but not on the live volume, or that changed.

NTFS keeps two sets of four timestamps per file: the `$STANDARD_INFORMATION` (SI) set, which is the one Windows shows, and the `$FILE_NAME` (FN) set. Hence the 8 rows of the expanded format. In the MACB format each file takes one row, marked with the letters M, A, C and B: the initials of the four timestamps (Modified, Accessed, Changed, Born).

```bash
# Expanded format: 8 rows per file (SI + FN timestamps)
vshadow-rs timeline -f evidence.E01 -o timeline.csv

# MACB format: 1 row per file with MACB flags
vshadow-rs timeline -f evidence.E01 --format macb -o timeline.csv

# Include live volume in the timeline
vshadow-rs timeline -f evidence.E01 --include-live -o timeline.csv
```

### Typical forensic workflow

```bash
# 1. Check for VSS stores
vshadow-rs info -f suspect.E01

# 2. Find what changed between VSS and live volume
vshadow-rs list-delta -f suspect.E01 -p "Windows/System32/winevt/Logs"

# 3. Extract pre-deletion logs from VSS
vshadow-rs extract -f suspect.E01 -s 0 -p "Windows/System32/winevt/Logs" -o ./recovered/

# 4. Generate a timeline of deleted/modified files
vshadow-rs timeline -f suspect.E01 -o timeline.csv

# 5. Parse recovered logs with masstin
masstin -a parse -d ./recovered/ -o lateral.csv
```

---

## What vshadow-rs adds

1. `list-delta` compares VSS snapshots against the live volume and shows exactly what changed, which no other tool does. It is the fastest way to find cleared logs, deleted files and tampered evidence.

2. `timeline` generates forensic MACB timelines from the delta: only the relevant changes, not the entire filesystem.

3. It reads E01 forensic images directly, without mounting, converting or extracting anything first.

4. It reads mounted volumes and live disks. Point it at a drive letter (`C:`, `D:`), a block device (`/dev/sda2`) or a mount point (`/mnt/evidence`) and it reads the raw volume directly. Since there is no need to image the disk first, it suits triage or working with a write-blocker.

5. It is pure Rust and cross-platform. It needs no FUSE, no Windows APIs and no C libraries, and it works on any OS.

6. It is both a library and a CLI: use the `vshadow` crate in your own Rust tools, or the `vshadow-rs` binary from the command line.

---

## Comparison with existing tools

| Feature | libvshadow (C) | vshadowmount | vshadowinfo | vshadow-rs |
|---------|:---:|:---:|:---:|:---:|
| Language | C | C (libvshadow) | C (libvshadow) | Rust |
| List VSS stores | Yes | No | Yes | Yes |
| Show GUIDs, dates | Yes | No | Yes | Yes |
| Show delta size | No | No | No | Yes |
| Mount as FUSE filesystem | No | Yes | No | No |
| List files in VSS store | No | Via mount | No | Yes |
| Extract files from VSS | No | Via mount | No | Yes |
| Compare VSS vs live (delta) | No | No | No | Yes |
| MACB timeline from delta | No | No | No | Yes |
| List files in live volume | No | No | No | Yes |
| Read E01 directly | No | No | No | Yes |
| Read mounted volumes / live disks | No | No | No | Yes |
| Auto-detect GPT/MBR | No | No | No | Yes |
| No C dependencies | No | No | No | Yes |
| No FUSE required | Yes | No | Yes | Yes |
| Cross-platform | Linux/Mac | Linux only | Linux/Mac/Win | Win/Linux/Mac |

> libvshadow is the reference C library by Joachim Metz, and vshadowmount and vshadowinfo are its command-line tools. vshadow-rs is an independent implementation in Rust that does not use libvshadow.

---

## How VSS works

This section and the next one ("Library usage") are for those who want to know the format from the inside or to program with the library. If you only want to use the tool, you can skip to "Integration with masstin".

Volume Shadow Copy uses a copy-on-write mechanism at the block level (16 KiB blocks):

1. When a snapshot is created, the catalog records its metadata (GUID, timestamp).
2. When a block is about to be overwritten, the old data is copied to a store area first.
3. To rebuild the snapshot, changed blocks are read from the store and unchanged blocks from the live volume.

vshadow-rs parses the on-disk structures: the volume header at `0x1E00`, the catalog (a linked list of 16 KiB blocks) and the block descriptors (32-byte entries that map original offsets to stored data).

---

## Library usage

```rust
use vshadow::VssVolume;

let mut reader = /* any Read+Seek source */;
let vss = VssVolume::new(&mut reader)?;

for i in 0..vss.store_count() {
    let mut store = vss.store_reader(&mut reader, i)?;
    // store implements Read + Seek — pass to ntfs crate
}
```

---

## Integration with masstin

[Masstin](/en/tools/masstin-lateral-movement-rust/) uses vshadow-rs to process forensic images with a single command:

```bash
masstin -a parse -f evidence.E01 -o timeline.csv
```

That command extracts EVTX from the live volume and from all VSS snapshots, and produces one lateral movement timeline that also holds the events the attacker deleted.

---

## Future work

- Read VSS directly from virtual machine disk images (VMDK, VHD, VHDX). This refers to the `vshadow-rs` tool: masstin already opens VMDK, VHD and VHDX images and recovers their shadow copies.
- Compare several VSS snapshots with each other (multi-store delta) to build a full change history.
- Detect and recover files that were deleted between snapshots using MFT analysis.
- Integrate with Plaso/log2timeline by exporting timelines in formats compatible with existing DFIR toolchains.
- Read AFF4 forensic images.
