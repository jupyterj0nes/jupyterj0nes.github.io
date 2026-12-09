---
layout: post
title: "AD DFIR Lab, Part 9. Collecting the Evidence: Forensic Imaging Pipeline"
date: 2026-04-15 02:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part9-forensic-imaging/
lang: en
ref: case-ad-dfir-lab-part9
tags: [dfir, lab, forensics, zfs, zstd, masstin, proxmox]
description: "Forensic imaging of all 7 lab VMs without shutting anything down: ZFS clones of snapshots, dd + zstd streamed over SSH with no extra disk on the Proxmox host, and a 52-minute, 42 GB benchmark in which the bottleneck turns out to be the network and not the CPU."
comments: true
---

*This is Part 9 of the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. Part 8 left a `noisy-ad-current` snapshot with 2 years of realistic narrative. Part 9 pulls that snapshot out as a forensic image, intact and ready to analyze.*

## From a snapshot in Proxmox to an image you can analyze

When Part 8 finished, the lab had on every VM a ZFS snapshot called `noisy-ad-current` with ~21k persona-driven activity markers, ~1.3 million EVTX events backdated across 2 years, Prefetch files and NTFS timestamps: a complete synthetic dataset.

But a snapshot that lives inside Proxmox is not a forensic image. It's a live block device managed by ZFS. To analyze it with tools like masstin, chainsaw, Plaso, Volatility, FTK Imager or Autopsy you need the disk contents as a file (a raw image, an E01, a VMDK), something your forensic laptop can read.

Part 9 covers how to get each VM's disk state from the Hetzner Proxmox host to your local analysis machine, as a forensic image and under the three usual constraints:

1. Consistency: the image must represent a single point-in-time state, not a smeared mix.
2. No downtime: the lab should keep running, and imaging should not force VM shutdowns.
3. Tight disk budget: the Proxmox host has limited space and you can't afford to stage a 320 GB raw dump locally before transferring it.

The solution that meets all three fits in one command. I explain each piece first and then show a benchmark of imaging all 7 lab VMs.

## The approach DFIR tutorials usually show

Classic forensic imaging of a running Windows host looks something like this:

```bash
# Shut down the VM cleanly
qm shutdown 106
# Wait for it to stop
# ...now dd the block device
dd if=/dev/vm-106-disk bs=16M of=/tmp/vm-106.raw
# Copy to analysis machine
scp /tmp/vm-106.raw me@laptop:/mnt/cases/
```

In this lab, each of the three steps brings a problem.

The first is forced downtime. Shutting down every VM to image it means the lab goes offline. If you're trying to simulate an incident response exercise, or capture state while something is running, it is no longer any use.

The second is intermediate staging. `dd if=... of=/tmp/...` writes the whole raw image to Proxmox's local disk first. For a 50 GB Windows zvol that's 50 GB of temporary storage, and with 7 VMs you need 320 GB of scratch space on the host. The Proxmox root partition on this lab has about 13 GB free: it would fill instantly and brick the box.

The third is the transfer. Uncompressed, 320 GB going over the wire at ~13 MB/s (the sustained bandwidth I measured) would take 6.8 hours, too long for a workflow you want to run before every attack session.

## The approach the lab uses: ZFS snapshots, clones and streaming compression

Two ZFS primitives do the heavy lifting. Two terms first. A **zvol** is a ZFS volume presented as a block device, that is, as a disk, and each VM's disk is a zvol. **Copy-on-write** means ZFS does not overwrite blocks: when one changes it writes a new copy, which is why a snapshot or a clone shares everything unchanged with the original.

The first primitive is the snapshot, a read-only, point-in-time view of a zvol. This already exists from Phase 10: `noisy-ad-current` is a snapshot of each VM's disk captured at a specific moment. The VM keeps writing to its live state after the snapshot was taken, but the snapshot is frozen and cannot be changed. That is the "consistency" forensics needs, with no smearing and no partial updates. Taking a filesystem at the moment of a ZFS snapshot is equivalent to the ["pull the plug" image](https://en.wikipedia.org/wiki/Pull_the_plug_procedure) of a running host at that moment, without pulling any plug.

The second is the clone of a snapshot, which is instant and practically free. A ZFS clone takes a snapshot and exposes it as a new writable zvol that shares blocks with the snapshot via copy-on-write. Creating a clone is an O(1) metadata operation: it takes milliseconds and uses no extra disk.

```bash
# Clone the snapshot into a new device
zfs clone vmstore/images/vm-106-disk-0@noisy-ad-current \
          vmstore/images/vm-106-forensic-tmp

# Now /dev/zvol/vmstore/images/vm-106-forensic-tmp exists as a block device
# containing exactly the snapshot's state
ls -l /dev/zvol/vmstore/images/vm-106-forensic-tmp
# -> brw-rw---- 1 root disk 230, 8 Apr 15 02:29 /dev/zvol/...
```

With the two together, you get a consistent image of a VM without touching the live disk: clone the snapshot, read the clone with dd and destroy the clone. The live VM never notices and there is no downtime.

And instead of dumping to a scratch file on the Proxmox host, the dd output goes through `zstd` (compression) and through SSH (network transport), and lands directly on the analyst laptop's disk. The Proxmox host reads blocks from ZFS, compresses them on the fly and sends them through the tunnel, without writing anything to its own filesystem during the dump. Nothing is left behind on Hetzner.

```bash
# From the analyst laptop:
ssh root@hetzner "
    zfs clone vmstore/images/vm-106-disk-0@noisy-ad-current \
              vmstore/images/vm-106-forensic-tmp
    dd if=/dev/zvol/vmstore/images/vm-106-forensic-tmp bs=16M status=none \
      | zstd -T0 -10
    zfs destroy vmstore/images/vm-106-forensic-tmp
" > /mnt/forensic/vm-106-ws01.raw.zst
```

That's the whole technique, in one command. (`hetzner` is an SSH alias for the server. Further down the same host appears by its IP.) The rest of the post explains why each piece was chosen.

## Why `raw + zstd` and not E01 / qcow2 / VMDK

masstin, the tool I wrote for lateral-movement forensics, handles four image formats natively. I checked with a real 109-image case to make sure:

```
=> Image 2/109: SRV-FILE01.dd  (DD, 119.2 GB)        ← raw dd
=> Image 3/109: E01Capture.E01   (E01, 3.9 GB)         ← EnCase/libewf
=> Image 4/109: DC01_2016.vmdk (VMDK, 100.0 GB)     ← VMware
=> Image 46/109: win10-2004.vmdk (VMDK, 60.0 GB)
```

So masstin doesn't impose the format. I chose it on size, speed and how simple it is to operate. This is how the alternatives compare for a 50 GB Windows zvol with ~10 GB used:

| Format | Size | Time | masstin | Notes |
|---|---:|---:|---|---|
| dd uncompressed | 50 GB | ~50s on disk | Yes | Unusable over the wire |
| raw + zstd -10 | ~5 GB | ~7 min | Yes | The one chosen |
| raw + zstd -19 | ~3.5 GB | ~14 min | Yes | Only worth it on fast links |
| qcow2 compressed | ~5 GB | ~2 min | No | Needs conversion for some tools |
| E01 default | ~5.5 GB | ~5 min | Yes | Slightly larger |
| E01 max compression | ~5 GB | ~10 min | Yes | Same size as zstd, 3x slower |

`zstd -10` wins on everything except chain-of-custody metadata. E01 carries SHA1 hashes inside the file format itself, with metadata about the acquisition tool, timestamps and operator. If you're imaging a machine that might end up in court, that matters. A training lab doesn't need it.

I went with raw + zstd for two practical reasons.

The first is that, for this workload, zstd compresses better than E01's zlib. zlib is from 1995 and zstd from 2015: on the same input, zstd produces a smaller output in less time on all common datasets. This lab's Windows Server zvols compress to ~13% of their `volsize` with zstd -10. zlib in E01 at max compression plateaus at ~10%, but takes 3-5x longer to get there.

The second is that any forensic tool opens raw. With a `dd.raw` you can `losetup` it, `mmls` it, `fls` it, or hand it to Autopsy, chainsaw, masstin, X-Ways or FTK Imager, with no conversion. E01 and VMDK require format-aware tools. `.raw.zst` decompresses with a single `zstd -d` command and then it's a disk image.

If a specific case later demands E01 metadata, `libewf-utils` includes `ewfacquire`, which can read from the same ZFS clone device and produce an E01 with its own acquisition metadata. That's 10 more lines in the script when it's needed.

## The script

The script is `scripts/lab-forensic-dump.sh` and it has three subcommands:

```
lab-forensic-dump.sh estimate [vmid ...]
    Predict dump sizes (no I/O on block devices)

lab-forensic-dump.sh dump <vmid> <snapshot> [--level N]
    Stream raw+zstd to stdout (for SSH pipe usage)

lab-forensic-dump.sh local <vmid> <snapshot> <output> [--level N]
    Write to a local file on Proxmox + SHA256 sidecar
```

The `dump` subcommand is the piece that runs inside the SSH tunnel. It's built to leave no footprint on the Proxmox host: the clone costs nothing in ZFS, the dd pipe never writes to disk on Proxmox, and the clone is destroyed via a bash `trap` however the function exits (success, error, or signal interrupt).

Three pieces of bash and Linux show up in the code:

- `trap`: tells bash which function to run when the script ends or receives a signal.
- `PIPESTATUS`: a bash array with the exit code of each command in the last pipe. Without it you would only know whether the last one failed.
- udev: the Linux service that creates the device files in `/dev`. It takes a moment to create the clone's, which is why the script waits.

This is the core of the script:

```bash
do_dump() {
    local vmid="$1"
    local snap="$2"
    local level="$3"

    local source="${POOL}/vm-${vmid}-disk-0@${snap}"
    zfs list -H -t snapshot "$source" >/dev/null 2>&1 \
        || die "snapshot not found: $source"

    # Fixed name per VM so orphan clones from previous crashes get reused
    local clone="${POOL}/vm-${vmid}-forensic-tmp"

    # Destroy stale clone if present (previous run died before cleanup)
    if zfs list -H "$clone" >/dev/null 2>&1; then
        log "removing stale clone: $clone"
        zfs destroy "$clone" || die "couldn't destroy stale clone"
    fi

    log "cloning $source -> $clone"
    zfs clone "$source" "$clone" || die "zfs clone failed"
    CLONE="$clone"     # register for EXIT trap cleanup

    local zvol_device="/dev/zvol/${clone}"
    # Wait for udev to create the device node (up to 10s)
    for _ in $(seq 1 20); do
        [ -b "$zvol_device" ] && break
        sleep 0.5
    done

    log "dumping $zvol_device with zstd -T0 -${level}"
    dd if="$zvol_device" bs="16M" status=none 2>/dev/null \
        | zstd -T0 "-${level}" --quiet

    local rc=${PIPESTATUS[0]} zst_rc=${PIPESTATUS[1]:-0}

    zfs destroy "$clone" 2>/dev/null || true
    CLONE=""

    [ "$rc" -eq 0 ] && [ "$zst_rc" -eq 0 ] || die "dump failed rc=$rc zst=$zst_rc"
}
```

Three details of the code need explaining:

- The clone name is fixed (`vm-${vmid}-forensic-tmp`) instead of being based on the PID. If a previous run died mid-dump and left a clone behind, the next run destroys it and starts fresh. With PID-based names, clones would accumulate forever.

- `PIPESTATUS[0]` and `PIPESTATUS[1]` are captured in a single statement. Bash's `PIPESTATUS` array is reset by every command, including `local`. If you write two `local` declarations back to back, the second one finds `PIPESTATUS` empty and, under `set -u`, bash errors out with "unbound variable". The fix is to capture both values into pre-declared local vars first, or use a single assignment. I learned this the hard way on the first test run.

- The trap cleanup sits at the script level:

  ```bash
  CLONE=""
  cleanup_clone() {
      [ -n "$CLONE" ] && zfs destroy "$CLONE" 2>/dev/null
  }
  trap cleanup_clone EXIT INT TERM
  ```

  Whatever happens (clean exit, error, Ctrl+C, SIGTERM), the trap runs and destroys the clone the script has registered. That way no orphan clones are left behind.

## The estimate subcommand

Before dumping, it helps to know how much space the output will take on the analyst laptop. ZFS says so directly:

```bash
zfs get -Hp volsize,referenced vmstore/images/vm-101-disk-0
```

- `volsize` is what the VM sees as its disk (50 GB for the lab's Windows VMs)
- `referenced` is the data actually allocated (much less, because it is thin-provisioned)

Those two values give the compressed size through a simple ratio. At first I used `referenced × 0.4`, going by what people usually say about zstd ratios on general data. The benchmark showed that was wrong: for this lab's Windows Server VMs, with 2 years of phase10 activity, the ratio is closer to 0.7.

It comes out higher than my guess because the generated EVTX files have a lot of entropy. Every event carries a unique timestamp (to the microsecond), unique Event Record IDs, unique GUIDs in many fields, user SIDs and machine SIDs, and the compressor can't reduce that information. The NTFS metadata and Windows system files compress reasonably well (~50-60%), but the generated noise is practically incompressible.

Linux comes out at ~0.6 because ext4 is denser and the generated activity has less entropy.

The estimate now uses `used × 0.7` for every VM. It over-predicts Linux slightly (safer than under-predicting) and is accurate for Windows:

```
VMID   NAME                       VOLSIZE       USED     EST-ZST
----------------------------------------------------------------------
101    DC01-kingslanding             50GB      8.0GB       ~5.6GB
102    DC02-winterfell               50GB      8.1GB       ~5.7GB
103    SRV02-castelblack             50GB       12GB       ~8.1GB
104    DC03-meereen                  50GB      8.7GB       ~6.1GB
105    SRV03-braavos                 50GB      9.3GB       ~6.5GB
106    WS01-highgarden               50GB       14GB       ~9.4GB
107    LNX01-oldtown                 20GB      1.4GB       ~940MB
----------------------------------------------------------------------
TOTAL                               320GB       60GB         ~42GB
```

That is 320 GB of `volsize`, 60 GB of `referenced` and ~42 GB compressed. The compression ratio against volsize is ~13%, which takes the transfer from too slow to be practical to done within a lunch break.

## The benchmark: all 7 VMs imaged in one session

I ran the full pipeline end-to-end on 2026-04-15, streaming each VM through SSH from Hetzner (`203.0.113.229`, Germany) to a forensic disk on my laptop in Spain. This is the loop (in Git Bash on Windows, where `/i/forensic` is drive `I:`; change the path to your own disk's):

```bash
OUTDIR="/i/forensic/lab-$(date -u +%Y-%m-%d)"
mkdir -p "$OUTDIR"

for vm in 101 102 103 104 105 106 107; do
    ssh root@203.0.113.229 \
        "/root/lab/scripts/lab-forensic-dump.sh dump $vm noisy-ad-current" \
        > "$OUTDIR/vm-${vm}.raw.zst"
done
```

Results:

| VM | Name | Compressed | Time | Throughput |
|----|------|---:|---:|---:|
| 101 | DC01-kingslanding | 5.4 GB | 6m 40s | 13 MB/s |
| 102 | DC02-winterfell | 5.5 GB | 7m 00s | 13 MB/s |
| 103 | SRV02-castelblack | 8.0 GB | 9m 45s | 13 MB/s |
| 104 | DC03-meereen | 5.8 GB | 7m 10s | 13 MB/s |
| 105 | SRV03-braavos | 6.4 GB | 8m 11s | 13 MB/s |
| 106 | WS01-highgarden | 9.8 GB | 12m 11s | 13 MB/s |
| 107 | LNX01-oldtown | 840 MB | 1m 33s | 9 MB/s |
| Total | | 42 GB | 52m 34s | |

The SHA256 of each compressed file went into `hashes.sha256` and the timestamps into `benchmark.log`. The whole run took 52 minutes and 34 seconds, end-to-end, with my laptop doing nothing else during the wait.

The loop above is simplified. The real benchmark script also saves each dump's stderr to `vm-N.stderr` and the timings to `benchmark.log`, which is why those files show up in the listing further down.

**Mind what those hashes prove**: they are computed on the files already received. They let you detect any later change, but they do not show the transfer arrived intact. For that you also have to compute the hash at the source and compare the two.

Three observations came out of the run.

### The bottleneck is the network, not the CPU

Every Windows VM went at exactly 13 MB/s, which is ~100 Mbit/s sustained. The clone is instant, the dd reads ZFS at >1 GB/s (NVMe) and `zstd -T0 -10` multithreaded runs at ~500 MB/s on the Proxmox host's CPU, so the CPU is idle for 95% of the dump. The only thing working flat out is the SSH tunnel, which carries the compressed bytes across the Internet to my laptop.

This matters for tuning. Raising zstd to `-19` would not make the dump faster. The compressed stream would be smaller, but the limit is already the network speed and not how fast Proxmox can push bytes, so spending more CPU on better compression doesn't reduce the wall clock time. It would only help on a symmetric 1 Gbit+ link, where zstd becomes the bottleneck rather than the pipe.

If you're on a faster link than I was (colo host, fiber to fiber, 200+ Mbit/s), it's worth reconsidering. On my 100 Mbit/s link, `-10` is fine.

### Windows Server VMs sit around 6 GB, and WS01 and SRV02 are the outliers

The three DCs (101, 102, 104) came out at 5.4-5.8 GB, the ADCS server (105) at 6.4 GB, SRV02 (103) at 8.0 GB and WS01 (106) at 9.8 GB.

The order reflects how much Phase 10 activity touched each VM:

- WS01 is the heaviest because it's the only Windows 10 workstation, and jon.snow used it every workday for 2 simulated years. That is two years of Prefetch, user profile state, Chrome process traces and user hive growth. A workstation accumulates far more distinct content than a DC does.
- SRV02 is second because it hosts 4 human personas plus the system.backup job: every day of the narrative generated multiple events per round on this VM, from 5 different users. It also runs IIS and MSSQL in the background.
- The DCs get only `system.replication` for their respective domains and a couple of cross-forest auths, with a similar volume on each DC.
- SRV03 (ADCS) gets system.adcs every round and nothing else.
- LNX01 is small because its volsize is 20 GB (against 50 on Windows) and Linux packs its files densely, with less empty space.

It also works as validation that Phase 10 generated the activity distribution I designed into `personas.yaml`: the sizes are proportional to each VM's persona count and per-persona activity load.

### The hashes file got cut off mid-write on the first run

My benchmark script's final step was this:

```bash
echo "=== SHA256 ===" >> "$BENCH"
cd "$OUTDIR" && sha256sum *.raw.zst | tee hashes.sha256
```

The `tee` redirection creates `hashes.sha256`, but in most shells writes are line-buffered. If I read the file too early, I see only the first few lines. That happened on the first check: there were 4 of 7 hashes in the file even though the `benchmark.log` already had all 7.

Re-running `sha256sum` directly produced the complete file. It isn't a bug, it's a matter of timing. Still, it helps to remember that the moment the task reports completion and the moment all intermediate files are flushed to disk are not exactly the same.

## What's on the laptop now

```
/i/forensic/lab-2026-04-15/
├── benchmark.log          1.8 KB  (full session log with timings)
├── hashes.sha256          620 B   (7 SHA256 hashes, verified)
├── vm-101.raw.zst         5.4 GB
├── vm-101.stderr          247 B   (sidecar log from Proxmox-side script)
├── vm-102.raw.zst         5.5 GB
├── vm-102.stderr          247 B
├── vm-103.raw.zst         8.0 GB
├── vm-103.stderr          247 B
├── vm-104.raw.zst         5.8 GB
├── vm-104.stderr          247 B
├── vm-105.raw.zst         6.4 GB
├── vm-105.stderr          247 B
├── vm-106.raw.zst         9.8 GB
├── vm-106.stderr          247 B
├── vm-107.raw.zst         840 MB
└── vm-107.stderr          202 B
```

That is 42 GB in total. The laptop disk still has 780 GB free, so there's plenty of room to decompress, process, and keep the `.zst` archive next to the extracted `.raw` files.

The next step is to decompress and run masstin in bulk mode:

```bash
cd /i/forensic/lab-2026-04-15

# Decompress in place, removing the .zst after each file to keep the
# peak disk footprint flat rather than doubled
for f in *.raw.zst; do
    zstd -d --rm "$f"
done

# Run masstin across the whole directory
masstin -a parse -d . -o masstin-output.csv --overwrite
```

That produces one unified CSV with all the lateral-movement events masstin can extract from the 7 images: logons, SMB sessions, WinRM/WMI/PsExec traces, Kerberos tickets, MountPoints2 registry writes, scheduled task remote triggers, and the rest of the toolkit. In this lab that is 256,237 events, from 30+ user accounts across all 3 domains.

The output is meant to be loaded into Neo4j or Memgraph for hunting on the graph, with masstin's `load-neo4j` and `load-memgraph` actions. The step by step is in the [Memgraph visualization]({% post_url en/2026-04-07-memgraph-visualization %}) article. This is the result of loading the full lab timeline into Memgraph, where each node is a machine and each edge an authentication or lateral connection:

![Full lab lateral-movement graph in Memgraph: 256K events, 7 VMs, 3 domains](/assets/img/posts/ad-dfir-lab/masstin-memgraph-full-lab.png){:loading="lazy"}

The dense clusters at the top are the Domain Controllers, with thousands of cross-domain Kerberos authentications between the three domains. The nodes with fewer edges, below, are the member workstations and servers. It is the topology of two years of simulated corporate activity, and the attacker will leave their footprint on top of it.

That is already Part 10. Part 9 ends here, with the pipeline validated and the dataset on my disk.

## Part 10

Part 10, "Fire and Blood: Attack Scenarios and Forensic Analysis", will run attacks from Kali on a fresh `noisy-ad-current` rollback. The VMs will then be re-imaged with this pipeline and masstin will process the before/after pair, to see which artifacts give the attacker away.

---

*Next: Part 10: Fire and Blood: Attack Scenarios and Forensic Analysis (coming soon)*

*Previous: [Part 8: A Day in the Realm: Generating Two Years of Historical Noise]({% post_url en/2026-04-13-ad-dfir-lab-part8-historical-noise %})*
