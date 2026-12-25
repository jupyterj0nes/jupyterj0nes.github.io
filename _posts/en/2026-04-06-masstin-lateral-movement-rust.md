---
layout: post
title: "Masstin: Lateral Movement Analysis at Rust Speed"
date: 2026-04-06 07:00:00 +0100
category: tools
section: masstin
order: 1
lang: en
ref: tool-masstin
tags: [masstin, lateral-movement, rust, neo4j, memgraph, evtx, tools]
description: "Masstin is a Rust-based DFIR tool that parses forensic artifacts and generates unified lateral movement timelines, with graph database visualization."
comments: true
image: /assets/images/social/masstin.png
---

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "masstin",
  "alternateName": "Masstin",
  "description": "Masstin is a Rust-based DFIR tool that parses Windows EVTX, Linux logs, UAL databases, Cortex XDR exports, custom logs and forensic disk images (E01/dd/VMDK including streamOptimized) into a unified lateral movement timeline, with Neo4j and Memgraph graph visualization and a statistical lateral movement hunt (graph-hunt) that measures every connection against the network's own baseline.",
  "url": "https://weinvestigateanything.com/en/tools/masstin-lateral-movement-rust/",
  "downloadUrl": "https://github.com/jupyterj0nes/masstin/releases/latest",
  "softwareVersion": "1.4.4",
  "applicationCategory": "SecurityApplication",
  "applicationSubCategory": "Digital Forensics and Incident Response",
  "operatingSystem": "Windows, Linux, macOS",
  "programmingLanguage": "Rust",
  "license": "https://www.gnu.org/licenses/agpl-3.0.html",
  "codeRepository": "https://github.com/jupyterj0nes/masstin",
  "author": {
    "@type": "Person",
    "name": "Toño Díaz",
    "url": "https://github.com/jupyterj0nes",
    "sameAs": "https://www.linkedin.com/in/antoniodiazcastano/"
  },
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "keywords": "DFIR, lateral movement, EVTX, UAL, VSS, Neo4j, Memgraph, Velociraptor, KAPE, Cortex XDR, incident response, digital forensics, Rust, EVTX carving, BitLocker, Windows Security events, 4624, 4778, 4779"
}
</script>

![Masstin Logo](/assets/images/masstin-logo.png){: style="display:block; margin: 0 auto 2rem; max-width: 100%; width: 600px;" loading="lazy"}

## The problem

An attacker has got into your network and moved across Windows servers, Linux machines and cloud infrastructure. The evidence is scattered: EVTX files from 50 machines, Linux auth logs from a dozen servers, network data from your EDR. You have to reconstruct the path they took, with every hop, every credential used and every failed attempt, and you have to do it quickly.

Masstin parses all of these sources and merges them into a single chronological timeline. A Windows RDP logon, a Linux SSH brute-force and an EDR network connection sit side by side in the same format, ready to analyse or to load into a graph.

- Repository: [github.com/jupyterj0nes/masstin](https://github.com/jupyterj0nes/masstin)
- License: AGPL-3.0
- Platforms: Windows, Linux and macOS. It is a single binary with no dependencies.

---

## Everything it does

This table is reference material: it lists everything masstin does, with technical detail you do not need to get started. If this is your first time, skip to [Install](#install) and come back when you are looking for something specific.

| Feature | Description | Article |
|---------|-------------|---------|
| Unified cross-OS image parsing | A single `parse` command detects the OS of every partition: NTFS gets Windows parsing (EVTX + UAL + VSS) and ext4 gets Linux parsing (auth.log, wtmp, audit.log, systemd-journald binary logs, etc.), and it all ends up in one timeline. Point it at a folder of mixed images and you get a single CSV, with no manual steps. | [Forensic images](/en/tools/masstin-vss-recovery/) |
| graph-hunt: statistical detection | Every connection after the cutoff is measured against the network's own baseline: p-values, the false discovery rate as the only parameter, Hopper classes, chain reconstruction from a seed, an analyst report. Runs straight from the CSV, no database or plugin needed | [graph-hunt](/en/tools/masstin-graph-hunt/) |
| Multi-directory incident analysis | Analyze dozens of machines at once with multiple `-d` flags, which is what a ransomware investigation needs | [Parse evidence](#parse-evidence) |
| Cross-platform timeline | Windows EVTX + Linux SSH + EDR data in one timeline: `parse` merges across operating systems | [Windows](/en/artifacts/security-evtx-lateral-movement/) / [Linux](/en/artifacts/linux-forensic-artifacts/) / [Cortex](/en/artifacts/cortex-xdr-artifacts/) |
| [40 channel and event ID pairs](/en/tools/masstin/#windows) across 14 EVTX families (37 unique IDs) + task XML | Security.evtx, Terminal Services, SMBServer, SMBClient, RdpCoreTS, WinRM, WMI-Activity, Sysmon (Event 3 network connections) + remote task detection. Covers RDP, SMB, Kerberos, NTLM, share access, PowerShell Remoting, WMI and Scheduled Tasks | [Security.evtx](/en/artifacts/security-evtx-lateral-movement/) / [RDP](/en/artifacts/terminal-services-evtx/) / [SMB](/en/artifacts/smb-evtx-events/) |
| Event classification | Every event is classified as `SUCCESSFUL_LOGON`, `FAILED_LOGON`, `LOGOFF` or `CONNECT` | [CSV Format: event_type](/en/tools/masstin-csv-format/) |
| Recursive decompression | Extracts ZIP and triage packages recursively (KAPE, Velociraptor, UAC, Cortex; tar / tar.gz streamed, nested in each other), handles archived logs with duplicate filenames and tries the common forensic passwords | [Linux artifacts: triage support](/en/artifacts/linux-forensic-artifacts/) |
| Linux hostname and year inference | Detects the hostname, infers the year from [dpkg.log](/en/artifacts/masstin/dpkg/), supports Debian (`auth.log`) and RHEL (`secure`), in RFC3164 and RFC5424 formats | [Linux artifacts: inference](/en/artifacts/linux-forensic-artifacts/) |
| systemd-journald binary logs | Pure-Rust reader for `/var/log/journal/*.journal[~]`, with compact mode and zstd decompression. You need it on Ubuntu 22 / RHEL 8+ with SSSD + Active Directory, where `/var/log/auth.log` is empty because PAM routes auth through the journal. It walks the sshd events and applies the same `Accepted`/`Failed password` regexes as for text logs. Works on Windows analyst hosts without libsystemd. | [Linux artifacts: systemd-journald](/en/artifacts/linux-forensic-artifacts/#systemd-journald-binary-logs--the-missing-half-on-modern-linux) |
| Graph visualization with noise reduction | Direct upload to Neo4j or Memgraph with connection grouping (earliest date + count) and automatic IP-to-hostname resolution | [Neo4j](/en/tools/neo4j-cypher-visualization/) / [Memgraph](/en/tools/memgraph-visualization/) |
| Temporal path reconstruction | Cypher query to find the chronologically coherent attacker route between two nodes | [Neo4j: temporal path](/en/tools/neo4j-cypher-visualization/) / [Memgraph: temporal path](/en/tools/memgraph-visualization/) |
| Session correlation | The `logon_id` field lets you pair logon and logoff events and work out how long a session lasted | [CSV Format: logon_id](/en/tools/masstin-csv-format/) |
| Silent mode | `--silent` flag suppresses all output for integration with Velociraptor, SOAR platforms and automation pipelines | [Actions table](#available-actions) |
| Bulk evidence processing | Point `-d` at an evidence folder. Masstin recursively finds all E01/VMDK/dd images, detects the OS of each partition, extracts all artifacts from the live volume and from VSS, and groups the artifacts per image in the summary. One command for an entire incident | [Forensic images](/en/tools/masstin-vss-recovery/) |
| BitLocker detection | Detects BitLocker-encrypted partitions (`-FVE-FS-` signature) and warns the analyst, so no time goes into unreadable data | [Forensic images](/en/tools/masstin-vss-recovery/) |
| streamOptimized VMDK | Reads compressed VMDKs (OVA exports, cloud templates). Also handles incomplete SFTP uploads (`.filepart` fallback) | [Forensic images](/en/tools/masstin-vss-recovery/) |
| VSS snapshot recovery | Detects Volume Shadow Copies and extracts their EVTX, which recovers event logs the attacker deleted | [VSS recovery](/en/tools/masstin-vss-recovery/) |
| Mounted volume support | Point `-d D:` at a mounted volume or use `--all-volumes`: live EVTX and VSS recovery from connected disks, without taking an image | [Forensic images](/en/tools/masstin-vss-recovery/) |
| UAL parsing | Detects User Access Logging ESE databases: 3 years of server logon history that survive event log clearing | [UAL](/en/tools/masstin-ual/) |
| MountPoints2 registry | Extracts NTUSER.DAT from each user profile and parses MountPoints2, which holds user→server share connections with timestamps and survives log clearing. Handles dirty hives and transaction logs | [MountPoints2](/en/artifacts/mountpoints2-lateral-movement/) |
| EVTX carving | `parse --carve` scans the raw disk for EVTX chunks in unallocated space, and recovers events after both the logs and the VSS have been deleted. Implements Tier 1 (full 64 KB chunks) + Tier 2 (orphan record detection); Tier 3 (template matching) is planned. Builds synthetic EVTX files grouped by provider and parses them through the full pipeline. Three upstream parser bugs (infinite loops and multi-GB OOMs on corrupt BinXML) were reported and fixed in evtx 0.11.2; masstin keeps thread isolation + `catch_unwind` + `--skip-offsets` as an extra safety net | [EVTX carving](/en/tools/evtx-carving-unallocated/) |
| Transparent reporting | CLI shows artifact discovery, processing progress, hostname/year inferences and per-artifact event counts | [Parse evidence](#parse-evidence) |

---

## Install

### Download pre-built binary (recommended)

> You do not need the Rust toolchain: download the binary and run it.

| Platform | Download |
|----------|----------|
| Windows | [`masstin-windows.exe`](https://github.com/jupyterj0nes/masstin/releases/latest) |
| Linux | [`masstin-linux`](https://github.com/jupyterj0nes/masstin/releases/latest) |
| macOS (Apple Silicon) | [`masstin-macos-arm64`](https://github.com/jupyterj0nes/masstin/releases/latest) |
| macOS (Intel) | [`masstin-macos-x86_64`](https://github.com/jupyterj0nes/masstin/releases/latest) |

Go to [Releases](https://github.com/jupyterj0nes/masstin/releases) and download the binary for your platform.

The binary is a console program: it has no installer and it does not open with a double click. To use it:

1. Open a terminal (PowerShell on Windows) in the folder where you downloaded it.
2. On Linux and macOS, mark it as executable first (`chmod +x` on the file).
3. The examples on this page type plain `masstin`. You can rename the downloaded file to `masstin` (`masstin.exe` on Windows) or type the name it has. If the folder is not in your `PATH`, call it with `.\masstin.exe` on Windows and `./masstin` on Linux and macOS.

### Build from source (alternative)

```bash
git clone https://github.com/jupyterj0nes/masstin.git
cd masstin && cargo build --release
```

## First steps

With the binary ready, this is the usage guide, in the order the work usually goes: parse the evidence, look at the graph, follow the trail and hunt.

### Parse evidence

```bash
# The whole case folder: images, triages, loose EVTX, Linux logs, in one timeline
masstin -a parse -d /evidence/case/ -o timeline.csv

# Files and folders together: two images and a Linux triage
masstin -a parse -f DC01.e01 -f ubuntu-server.vmdk -d /evidence/linux-triage/ -o timeline.csv

# Also the EVTX records of cleared or overwritten logs, carved from the images
masstin -a parse -d /evidence/case/ --carve -o timeline.csv
```

<video autoplay loop muted playsinline style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;">
  <source src="/assets/video/masstin-parse-windows.mp4" type="video/mp4">
  masstin over 293 EVTX samples: discovery, per-folder breakdown, duplicates removed, the 14-column CSV.
</video>

### Visualize in a graph database

```bash
# Load into Memgraph (no auth needed)
masstin -a load-memgraph -f full-timeline.csv --database localhost:7687

# Load into Neo4j
masstin -a load-neo4j -f full-timeline.csv --database localhost:7687 --user neo4j
```

<video autoplay loop muted playsinline style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/masstin-memgraph-temporal-path.jpg">
  <source src="/assets/video/masstin-memgraph-temporal-path.mp4" type="video/mp4">
  A masstin timeline in Memgraph Lab: the hour of the intrusion, then the temporal path from the attacker to the workstation.
</video>

*A masstin timeline in Memgraph Lab: every login of the hour the attacker came in, then one query from the catalogue returns the chronologically valid path from the attacker's IP to the workstation. DFIR Madness "Szechuan sauce" case.*

### Reconstruct the attacker's path

The temporal path query finds the chronologically coherent route between two nodes. As written it is for Memgraph: `localDateTime()` is one of its functions. The Neo4j version is in the [Neo4j article](/en/tools/neo4j-cypher-visualization/).

```cypher
MATCH path = (start:host {name:'10.10.1.50'})-[*]->(end:host {name:'SRV-BACKUP'})
WHERE ALL(i IN range(0, size(relationships(path))-2)
  WHERE localDateTime(relationships(path)[i].time) < localDateTime(relationships(path)[i+1].time))
RETURN path ORDER BY length(path) LIMIT 5
```

![Temporal path in Memgraph](/assets/images/memgraph_temporal_path.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

### Follow the trail: where it came from and how far it got

The above needs a graph database. If you just want to look right now, masstin has a window of its own that reads the CSV directly:

```bash
masstin -a view -f timeline.csv
```

The graph shows you who talked to whom. What you want to know next is usually something else: how far someone could get after coming in through this machine or, the other way round, where they came in to reach a server that is compromised.

Tools › Paths covers both. Pick an origin and a destination and you get the chains of logins that join them, shortest first. Or pick only the origin and press "Everything from the origin": you get a tree of everything reachable from there, branch by branch, with the account and the time of every hop. "Everything into the destination" does the same thing backwards.

You do not need to know where to start, either. Leave the origin box empty, type an account, and the tree starts at every machine where that account begins to move. Tick "the same account all along" and each chain is one single account from start to finish.

Hops can be chained in two ways:

| Mode | When a hop is chained | What it means |
|---|---|---|
| By time | It leaves a machine after the hop that came into it, within a margin (24 hours by default) | This is "what could have happened". It finds a lot, and you have to read it with care |
| By session (logon ID) | It has to be tied to the session the previous hop opened | Either of two proofs will do: the machine itself wrote down that this session made the connection (a 4648 on Windows, an auditd `connect` on Linux), or the hop leaves while the session is still open, between its logon and its logoff |

In the list, a hop the machine recorded as made by that session is drawn `=(account time)=>`. The rest, `-(account time)->`. In a report that difference matters, because "it could have been" and "it was that session" cannot be written the same way.

Worth knowing before you use it:

- The search works on whatever the filters let through. With "Findings" on, only the hunt's findings count. There is a button to search the whole timeline.
- A machine that shows up by name in some rows and by IP in others is two nodes, and the path breaks there. Tools › Hosts and addresses tells you whose each address is, with the evidence, and joins them when you press the button. It joins nothing by itself.
- When there is no path, the window tells you why: the origin has no login of the kind that counts, nothing comes into the destination, or what you can reach from one and what arrives at the other never meet.

All of this comes with masstin 1.5.0.

### Hunt without knowing what to look for

Once the timeline exists, `graph-hunt-csv` covers what an analyst wants to know on the first day: what is new for this network in everything that happened after the compromise. It needs no database and no plugin. Every connection in the window is measured against the baseline, the only number you choose is the false discovery rate and the report explains each finding in words.

The terms, in plain words:

- **Baseline**: what the network was doing before the cutoff date (`--investigation-from`). It is taken as normal.
- **p-value**: the probability of seeing something this unusual if it were normal activity. The smaller it is, the more unusual the connection.
- **False discovery rate**: the share of findings you accept may be false alarms. At 5 %, out of every 100 flagged connections about 5 are expected to be nothing.

On the public Los Alamos set (21 million logins, 749 labelled red-team events), with no hint given, the red-team machine comes out at rank 1 and 204 connections survive the 5 % false discovery rate. The 22-minute run is cut in the recording.

```bash
masstin -a graph-hunt-csv -f timeline.csv --investigation-from "2026-03-15 00:00:00" \
        --report hunt.md -o hunt.csv
```

<video autoplay loop muted playsinline style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;">
  <source src="/assets/video/masstin-graph-hunt-lanl.mp4" type="video/mp4">
  graph-hunt-csv on the public LANL set, no seed: 21 million logins, 204 significant connections, the red-team machine at rank 1.
</video>

How it decides, and what it found on the public LANL set, is in the [graph-hunt post](/en/tools/masstin-graph-hunt/).

---

## Available actions

| Action | Description |
|--------|-------------|
| `parse` | The one to use. Reads any mix of evidence from `-d` folders and `-f` files (EVTX, triages, disk images, Linux, macOS, Winlogbeat) into one timeline. `--carve` adds the carved EVTX records, `--rules` your custom parsers. See [One action: parse](#one-action-parse) |
| `parse-cortex` | Reads a Cortex XDR tenant's lateral movement through its API. `--cortex-sources` chooses what: network connections, the event logs the agents send and the forensic collections |
| `parse-cortex-evtx-forensics` | Only the logs collected by Cortex XDR's forensics add-on |
| `view` | Opens masstin's own window on one or more timelines |
| `merge` | Combine multiple CSVs into a single chronological timeline |
| `load-neo4j` | Upload timeline to Neo4j for graph visualization |
| `load-memgraph` | Upload timeline to Memgraph for in-memory graph visualization |
| `merge-neo4j-nodes` | Fuse two `:host` graph nodes after loading (e.g., when an IP and a hostname were not auto-unified). No APOC required |
| `merge-memgraph-nodes` | Same as above, for Memgraph. No MAGE required |
| `graph-hunt-csv` | Statistical lateral movement hunt straight from the timeline CSV. Every connection after `--investigation-from` is measured against the baseline; Benjamini-Hochberg at `--alpha` decides; `--seed` reconstructs chains, `--report` writes the analyst report. No database. See [graph-hunt post](/en/tools/masstin-graph-hunt/) |
| `graph-hunt` | Same hunt on a graph loaded into Memgraph with `--ungrouped`. Everything is computed in memory; no MAGE needed |
| `graph-hunt-neo4j` | Same hunt on Neo4j (`--db <name>` for named databases). No GDS plugin needed |

### One action: `parse` {#one-action-parse}

You don't have to pick a parser. `-a parse` takes whatever you give it, `-d` for a folder (walked whole) and `-f` for a single file, says in one line what it found and reads it all in one pass:

```
        Found: 1 disk image, 4 triage packages (KAPE), 19 EVTX files, 2 Linux triages (26 files in 6 folders, 1.5 s)
```

- EVTX files and ZIPs full of them, UAL databases, KAPE / Velociraptor / UAC / Cortex XDR triages, disk images (E01, VMDK, VHD/VHDX, dd) with their shadow copies, Linux logs and triages, archives inside archives.
- macOS logs (`.logarchive` or the `log show` JSON) and Winlogbeat JSON, each read by its own parser in the same run.
- masstin timelines you pass with `-f` are merged in. The ones sitting inside the folders (an earlier run, another case) are left out, and the console tells you so.

Two things it can't guess, so you ask for them: `--carve` adds the EVTX records carved from the disk images (only the ones the live logs don't already hold), and `--rules` reads the VPN, firewall or proxy logs masstin doesn't know with your custom-parser rules. Everything ends up in the same CSV.

Whatever the evidence, any EVTX whose `Provider.Name` matches a channel masstin knows is parsed, whatever the file is called. Archived logs (`Security-YYYY-MM-DD-HH-MM-SS.evtx`, the ones the "Archive the log when full" retention policy produces), copies an operator renamed and extracts from third-party tooling all reach the right parser. The detail is in the [Archived EVTX post](/en/tools/masstin-archived-evtx-provider-dispatch/).

---

## Documentation

### Artifacts

| Artifact | Article |
|----------|---------|
| Security.evtx (14 Event IDs) | [Security.evtx and lateral movement](/en/artifacts/security-evtx-lateral-movement/) |
| Terminal Services EVTX | [Terminal Services EVTX](/en/artifacts/terminal-services-evtx/) |
| SMB EVTX | [SMB EVTX events](/en/artifacts/smb-evtx-events/) |
| WinRM, WMI-Activity + Scheduled Tasks: PowerShell Remoting (Event 6), remote WMI (Event 5858) and remotely created tasks (Author field) | [WinRM, WMI & Tasks](/en/artifacts/winrm-wmi-schtasks-lateral-movement/) |
| MountPoints2 (NTUSER.DAT): remote share connections taken from the registry, user→server with timestamps, which survive log clearing | [MountPoints2](/en/artifacts/mountpoints2-lateral-movement/) |
| Linux logs | [Linux forensic artifacts](/en/artifacts/linux-forensic-artifacts/) |
| Winlogbeat JSON | [Winlogbeat artifacts](/en/artifacts/winlogbeat-elastic-artifacts/) |
| Cortex XDR | [Cortex XDR artifacts](/en/artifacts/cortex-xdr-artifacts/) |
| Custom parsers (BYO logs) | VPN, firewall, proxy, web app: you define your log format in a YAML rule file and it is parsed like any other source. [masstin custom parsers](/en/tools/masstin-custom-parsers/) |

### Output format and advanced features

| Topic | Article |
|-------|---------|
| CSV columns, event_type, Event ID mapping, logon_id, detail | [CSV Format and Event Classification](/en/tools/masstin-csv-format/) |
| Forensic image analysis and VSS recovery | [Recovering deleted logs from VSS](/en/tools/masstin-vss-recovery/) |
| User Access Logging (UAL) | [Server access history from ESE databases](/en/tools/masstin-ual/) |
| vshadow-rs, pure Rust VSS parser | [vshadow-rs](/en/tools/vshadow-rs/) |
| Triage detection (KAPE / Velociraptor / Cortex): `parse` recognises triage packages by itself | [Triage detection in masstin](/en/tools/masstin-triage-detection/) |
| graph-hunt, statistical lateral movement detection: p-values against the network's own baseline, false discovery rate, Hopper classes, seed chains, analyst report; from the CSV, Memgraph or Neo4j, no plugins | [graph-hunt in masstin](/en/tools/masstin-graph-hunt/) |

### Graph databases

| Database | Article |
|----------|---------|
| Neo4j | [Neo4j and Cypher: visualization and queries](/en/tools/neo4j-cypher-visualization/) |
| Memgraph | [Memgraph: in-memory visualization](/en/tools/memgraph-visualization/) |
