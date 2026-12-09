---
layout: post
title: "Masstin triage detection: KAPE, Velociraptor, Cortex XDR and a per-source breakdown"
date: 2026-04-16 09:00:00 +0100
category: tools
section: masstin-read
order: 40
lang: en
ref: tool-masstin-triage-detection
tags: [masstin, triage, kape, velociraptor, cortex-xdr, dfir, tools]
description: "Masstin v0.12 detects KAPE, Velociraptor and Cortex XDR triage packages during the directory walk and groups every parsed artifact by its real source: forensic image, triage zip with hostname, plain archive, or full folder path. The console output tells the analyst which events came from which evidence."
comments: true
image: /assets/images/social/masstin.png
---

## The problem with leaf-directory grouping

Until now, when masstin finished parsing a folder of evidence, the per-artifact breakdown was grouped by the immediate parent directory name of each EVTX file. That sounds reasonable until you see what happens on a case.

If you have three KAPE triage zips in `D:\evidence\`, all containing EVTX files inside the same internal subdirectory (`<host>\C\Windows\System32\winevt\Logs\`), masstin would render them all as a single group called `Logs`:

```
[+] Artifacts with lateral movement events:
      => Logs (12,847 events total)
         - Security.evtx (10,234)
         - Microsoft-Windows-WinRM%4Operational.evtx (1,453)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (1,160)
```

Those are three different hosts and three different triages, all collapsed into "Logs", and the analyst has no way to tell which events came from which collection. It gets worse when you mix triages with forensic images and loose EVTX dumps in the same folder: every source flavour ends up merged into anonymous leaf-directory buckets.

The same was true for the discovery phase: masstin would say `100 compressed packages found` when what it had found was 100 EVTX inside 2 archives. The count was right and the noun was wrong, and there was no way to know what kind of archives they were.

The fix came in v0.12 and has two parts: triage detection during the directory walk, and per-source grouping in the final breakdown.

You do not have to switch anything on to use it: detection runs by itself every time you run `parse` on a folder. The command is at the end, in the "Try it" section. What comes in between explains how masstin recognises each kind of package and how to read the summary it prints. A *triage* is the package, usually a ZIP, in which a collection tool stores the forensic artifacts of one machine.

## How each triage tool is recognised

Most DFIR teams end up on a small set of triage collectors. From talking to analysts and looking at real case data, the three that come up over and over are:

- KAPE (Kroll Artifact Parser and Extractor), the de facto standard for Windows targeted-collection.
- Velociraptor Offline Collector, Velocidex's standalone collector, increasingly common for Linux+Windows mixed environments.
- Cortex XDR Offline Collector, Palo Alto's collector for endpoints already running the XDR agent.

Each one produces ZIP archives with a recognisable internal layout. Detection is pattern matching against the top-level entry list of a ZIP, and the patterns are stable enough that we can detect each one reliably and without false positives.

### Cortex XDR: a marker file of its own

Cortex XDR's offline collector writes a file called `cortex-xdr-payload.log` to its output. Only the XDR collector uses that filename: no other DFIR tool uses it and no normal triage process produces it, so a single match is conclusive.

In plain words: masstin checks whether the ZIP holds a file with that name. The pseudocode below says the same thing, and you do not need to know Rust to go on:

```rust
// pseudocode of the actual detector
if entries.iter().any(|n| n.ends_with("cortex-xdr-payload.log")) {
    return Some(TriageType::CortexXdr);
}
```

The Cortex XDR collector also follows a strict filename convention:

```
offline_collector_output_<HOSTNAME>_<YYYY-MM-DD>_<HH-MM-SS>.zip
```

So we extract the hostname from the filename whenever it matches that shape. Example: `offline_collector_output_TESTHOST01_2026-03-17_21-18-38.zip` → host `TESTHOST01`.

Inside the package, Cortex XDR has a per-module layout: each forensic artifact category is in its own `<name>-parsing/` or `<name>-collection/` folder, and each folder contains a nested `script_output.zip` with the actual evidence. EVTX files end up in `output/event_log-parsing/script_output.zip` inside paths like `entry_159_0/Microsoft-Windows-Windows Firewall With Advanced Security%4FirewallDiagnostics.evtx`. UAL `.mdb` databases end up in `output/user_access_logging_db-collection/script_output.zip`. The XDR collector covers about 70+ artifact modules.

The nested-zip recursion masstin already had (originally built for compressed triage packages) handles the double-zip layout with no special treatment: once detection identifies the outer package as Cortex XDR, the recursive walker finds the EVTX inside the inner zips and feeds them through the normal pipeline.

### Velociraptor: a signature made of several files

Velociraptor's offline collector doesn't have a single unique marker file, but the combination of root files is distinctive enough. An unencrypted Velociraptor collection always has these at the top level of its ZIP:

- `client_info.json`
- `collection_context.json`
- `uploads.json`
- `log.json`
- `requests.json`

The detection rule needs `client_info.json` plus at least one of `collection_context.json` or `uploads.json`. That combination doesn't occur in any other tool's output.

For encrypted collections (Velociraptor wraps the data zip in an outer container with a separate password file), the markers change to `metadata.json` + `data.zip`. The detector handles both variants.

Filename pattern: `Collection-<HOSTNAME>-<YYYY-MM-DD>T<HH_MM_SS>Z.zip`. Hostname extraction takes everything between the literal `Collection-` prefix and the first `-` followed by a digit (the start of the timestamp).

EVTX files inside Velociraptor collections sit in `uploads/auto/C%3A/Windows/System32/winevt/Logs/` (URL-encoded paths because the upload accessor stores them by literal source path). Linux artifacts go in similar `uploads/auto/` paths under the relevant POSIX directories.

### KAPE: heuristic with markers and a layout fallback

KAPE is the trickiest of the three because it doesn't enforce any single canonical filename or marker, and operators use it in many different ways. The detector tries two layers:

1. It first looks for direct markers: `_kape.cli` (the command-line file KAPE writes alongside its output) or `Console/KAPE.log` (the run log). Either is conclusive.
2. If the direct markers aren't present, it falls back to the layout: it counts entries matching the typical KAPE layout `<prefix>/C/Windows/System32/winevt/Logs/<name>.evtx`, and five or more matches trigger KAPE detection. This catches the common case where someone runs KAPE with `--zip <hostname>` and the resulting archive has the hostname as the top-level directory.

KAPE's lack of a strict filename pattern also makes hostname extraction unreliable. The detector is conservative on purpose: it only returns a hostname when the ZIP filename has a clear `<word>_<digits>...` shape, which is what you get from operators using `KAPE.exe ... --zip <hostname>_<timestamp>`. For ambiguous filenames like `kape-output.zip` the detector doesn't report a host, because omitting information is better than inventing it.

### UAC: added later for the Linux side

Since v1.1.0 [UAC (Unix-like Artifacts Collector)](https://github.com/tclahr/uac) is a recognised layout too. Its archives are detected by `uac.log` at the root plus the `[root]/` (or `live_response/`) layout directory, or by the enforced filename `uac-<host>-<os>-<YYYYMMDDhhmmss>.tar.gz`. The hostname comes from the filename; when UAC was run against a mounted image it writes `unknown`, so masstin falls back to `[root]/etc/hostname`, `/etc/sysconfig/network`, `uac.log`, `/etc/hosts` or the syslog header of the collected logs. masstin streams the tar.gz (only the log files are unpacked) and labels the group `[TRIAGE: UAC]`.

## Per-source grouping in the breakdown

What matters to you as an analyst: in the final summary, each group of events starts with a label that says where it came from. `[IMAGE]` is a disk image, `[TRIAGE: ...]` a recognised triage package, `[ARCHIVE]` any other ZIP and `[FOLDER]` a folder of loose files. The names shaped like `EvtxLocation::...` further down are parts of masstin's code; you can read past them.

The detection runs once per ZIP at discovery time and the result is stored in a `HashMap<zip_path, TriageInfo>`. Then, when each individual EVTX gets parsed and counted, masstin computes a **source label** for it:

```
[IMAGE]  HRServer_Disk0.e01
[TRIAGE: Cortex XDR]  triages/offline_collector_output_TESTHOST01_2026-04-13_15-30-00.zip  [host: TESTHOST01]
[TRIAGE: Velociraptor]  triages/Collection-WIN-DC01-2026-04-13T15_30_00Z.zip  [host: WIN-DC01]
[TRIAGE: KAPE]  kape-output/workstation05_20260413.zip  [host: workstation05]
[ARCHIVE]  archives/some-other-archive.zip
[FOLDER]  D:/evidence/loose/extracted_evtx
```

The labels are computed from the `EvtxLocation` enum that masstin already uses to track where each EVTX came from:

- `EvtxLocation::File(path)` where the path contains the `masstin_image_extract/` marker → forensic image extract → `[IMAGE]  <image-filename>`
- `EvtxLocation::File(path)` otherwise → loose file → `[FOLDER]  <full parent directory path>`
- `EvtxLocation::ZipEntry { zip_path, .. }` → look up the outer zip in the triage map → `[TRIAGE: <type>]` if detected, `[ARCHIVE]` otherwise. The label includes the immediate parent directory of the zip (`triages/host.zip`) so two physical copies of the same triage in different folders appear as different source groups instead of collapsing into one bucket with duplicate entries inside. That is extremely common in real cases: the client uploads a triage to `SFTP/...` and the IR team copies it to `To-IR/...`.

The phase-2 breakdown then groups by source label and renders each group with its event count plus the per-EVTX list. VSS-recovered events are tagged inline, so the analyst can tell at a glance which logs came from a shadow copy and which came from the live partition:

```
[+] Lateral movement events grouped by source (4 sources):

      => [IMAGE]  HRServer_Disk0.e01  (4521 events total)
         - Security.evtx (3220)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (134)
         - Security.evtx (1095)  [VSS]
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (72)  [VSS]

      => [TRIAGE: Cortex XDR]  triages/offline_collector_output_TESTHOST01_...zip  [host: TESTHOST01]  (834 events total)
         - Security.evtx (612)
         - Microsoft-Windows-WinRM%4Operational.evtx (89)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (133)

      => [TRIAGE: Velociraptor]  triages/Collection-WIN-DC01-...zip  [host: WIN-DC01]  (4521 events total)
         - Security.evtx (4380)
         - Microsoft-Windows-WinRM%4Operational.evtx (141)

      => [FOLDER]  D:/evidence/loose/extracted_evtx  (131 events total)
         - Security.evtx (120)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (11)
```

VSS tagging is automatic. masstin detects `partition_<N>_vss_<M>/` paths in the temp extraction tree and labels matching entries with a `[VSS]` suffix (or `[VSS-0]`, `[VSS-1]` when multiple snapshots from the same image coexist). Live entries carry no annotation. Within each `[IMAGE]` source group, items are sorted live-first and then by VSS index, so the analyst reads "what the system has now" at the top and "what masstin recovered from the snapshots" underneath, as a separate and clearly marked section. That is what masstin's VSS recovery feature is supposed to show. VSS recovery is one of the most valuable features in the tool, and the breakdown should put it in plain view instead of burying it under duplicate filenames that look identical.

Every event is accounted for. With this breakdown the analyst can immediately answer questions like *"how many WinRM events came from the live DC partition, how many from a shadow copy and how many from the Cortex XDR triage?"* without having to grep the CSV.

[![Real masstin output on the lab case folder: one disk image, four triage packages, a folder of loose EVTX files and two Linux triages, each one recognised and with its events grouped under its tag.](/assets/images/terminal/triage.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/terminal/triage.webp)

<p class="video-cap">Real masstin output on the lab case folder: one disk image, four triage packages, a folder of loose EVTX files and two Linux triages, each one recognised and with its events grouped under its tag.</p>

## Why ASCII tags instead of emoji

This section and the next one are change notes: they tell of decisions and fixes in the console output. If you only want to use the detection, skip to "What this means for `parse`".

I considered using emoji for the source markers (one each for image, triage, archive and folder), which look good in modern terminals. But the places masstin realistically runs include these:

| Environment | What happens to emoji |
|---|---|
| Windows Server 2016/2019 conhost (default font: Consolas, no emoji glyphs) | They render as boxes or `?` characters |
| PowerShell 5.1 in conhost legacy | Same problem |
| PowerShell ISE | Broken emoji rendering |
| RDP sessions to old Windows hosts | Depends on the remote font |
| SSH from Linux/Mac to Windows servers | Depends on local terminal capability |

These environments are the majority of real DFIR engagements. An analyst on RDP to a Windows Server 2019 who looks at a masstin run and sees `□` boxes instead of `💿` is a UX failure.

ASCII tags work everywhere. Combined with the colour styling that was already there (cyan / yellow / white / dim), they tell the sources apart just as clearly as emoji would:

- `[IMAGE]` in cyan bold
- `[TRIAGE: <type>]` in yellow bold
- `[ARCHIVE]` in white bold
- `[FOLDER]` in dim white

It also fits the rest of masstin's visual style, which has always been ASCII-only, with `=>`, `[+]`, `[1/3]` and the same `style().cyan().bold()` colour helpers.

## Discovery phase improvements

The triage detection isn't the only fix in this commit. The fixes for four other console-output bugs, from a previous verification report, went in with it:

### "Compressed packages found" said the wrong thing

The old message was:

```
[1/3] Searching for artifacts...
        100 compressed packages found
        => 102 EVTX artifacts found
```

But there were only 2 archives: the `100` was the number of EVTX inside them. The wording was misleading, and it now reads:

```
[1/3] Searching for artifacts...
        100 EVTX artifacts found inside 2 of 2 compressed archives
        => 102 EVTX artifacts found total
```

The "2 of 2" is useful too: it tells you that both scanned archives contributed at least one EVTX. If one of the archives was a generic ZIP with no EVTX inside (e.g. a zip that contains a forensic image rather than a triage), the message becomes:

```
[1/3] Searching for artifacts...
        100 EVTX artifacts found inside 1 of 2 compressed archives
        => 102 EVTX artifacts found total
```

So the analyst sees that one archive was scanned but contributed nothing, which is what you need when you point masstin at a folder and want to know whether all your archives were processed.

### A message when no archive contains EVTX

When a folder contained ZIPs but none of them had EVTX inside (because they were image archives, or password-protected with an unknown password, or empty), the old discovery phase showed nothing about them. The analyst could not tell whether masstin had even seen the archives.

Now, when archives are present but contributed zero entries, the discovery phase prints:

```
[1/3] Searching for artifacts...
        2 compressed archives scanned, none contained EVTX artifacts
        => 98 EVTX artifacts found total
```

That line makes it clear whether masstin opened your archives or not.

### Long path normalization

Windows generates 8.3 short names for any directory whose long name is older than the system, and PowerShell's `tempdir` for the current user often shows up as `C:\Users\ANALYS~1\AppData\Local\Temp\` instead of the long form. The `Output:` line in masstin's summary used to print the raw 8.3 short path:

```
Output: C:/Users/ANALYS~1/AppData/Local/Temp/timeline.csv
```

The path is now canonicalized via `std::fs::canonicalize` and Windows' `\\?\` verbatim prefix is stripped:

```
Output: C:/Users/analyst/AppData/Local/Temp/timeline.csv
```

### Cleaner Skipped wording

The old summary read:

```
Skipped: 100 (no relevant events or access denied)
```

That mixed two different cases: files masstin successfully parsed but found no lateral-movement events in (normal, expected) and files that failed to open due to permissions or corruption (anomalous, requires attention). Until masstin's parser stack returns a richer error type that distinguishes the two, the wording is:

```
Skipped: 100 (no relevant events found in file)
```

A full breakdown by cause (no_events / access_denied / parse_error) is on the roadmap for v0.12.1.

## What this means for `parse`

The triage detection and source grouping apply to everything `parse` walks looking for artifacts:

- On folders and ZIPs it walks the `-d` directories, finds loose EVTX, opens ZIPs, detects triages and groups by source.
- Disk images get the same labels. masstin extracts EVTX from forensic images into a temp directory whose path contains the `masstin_image_extract/` marker. The source-label helper recognises this marker and labels every extracted EVTX as `[IMAGE]  <image-filename>`.
- With mixed evidence, folders holding images, triages and loose EVTX all get classified correctly.
- Linux evidence gets the same treatment. The detection helpers are reused via `crate::parse::detect_triage_type()` and the per-source breakdown uses the same `print_artifact_detail_grouped` helper. Linux artifacts inside Velociraptor or Cortex XDR collections (which both support Linux endpoints) and inside UAC tarballs are attributed to their source triage.

The source labels are the same for every kind of evidence, so a `parse` run against a folder with one E01 image, two triage zips and a directory of loose `auth.log` files produces a single breakdown:

```
[+] Lateral movement events grouped by source (4 sources):

      => [IMAGE]  ubuntu-srv01.e01  (245 events total)
         - auth.log (180)
         - secure (45)
         - wtmp (20)

      => [TRIAGE: Velociraptor]  triages/Collection-LINUX-DC01-2026-04-13T15_30_00Z.zip  [host: LINUX-DC01]  (1834 events total)
         - auth.log (1500)
         - audit.log (334)

      => [TRIAGE: Cortex XDR]  triages/offline_collector_output_WIN-DB01_2026-04-13_16-15-22.zip  [host: WIN-DB01]  (612 events total)
         - Security.evtx (480)
         - Microsoft-Windows-WinRM%4Operational.evtx (132)

      => [FOLDER]  D:/evidence/standalone-syslog  (89 events total)
         - auth.log (89)
```

A single command gives four source classes, with every event attributed to its own.

After the summary, masstin prints a "Load into graph (pick one):" hint with both Memgraph and Neo4j commands ready to copy-paste. The output path is canonicalised to the long form, so 8.3 short names like `ANALYS~1` don't leak into the suggestion:

```
        Load into graph (pick one):
          Memgraph:  masstin -a load-memgraph -f C:/Users/analyst/.../timeline.csv --database localhost:7687
          Neo4j:     masstin -a load-neo4j   -f C:/Users/analyst/.../timeline.csv --database bolt://localhost:7687 --user neo4j
```

Both alternatives are shown together and with the paths in long form, so there is no need to look up the neo4j syntax separately.

## What's next

A few follow-ups are on the v0.12.1 backlog:

- A Skipped breakdown by reason, with separate `no_events` / `access_denied` / `parse_error` counters in the summary line. It requires a small refactor to the `parselog()` return type.
- Per-phase timing. For very long runs (100+ images) it helps to see how much time each of the 3 phases consumed. It is cosmetic, but it helps when debugging slow runs.
- More triage tools: Magnet RAM Capture, CyLR, Belkasoft Triage, IBM IRIS, and other less common collectors. PRs are welcome with a real sample ZIP and the marker pattern.
- Module enumeration for Cortex XDR triages: when one is detected, list which of its ~70 artifact modules are present, so the analyst can see at a glance whether the collection was full or partial. Currently the detection only reports the hostname and entry count.

If you want to contribute a new triage detector, the patterns are `pub(crate)` helpers in `src/parse.rs` (`detect_triage_type` + `extract_triage_hostname`). Adding a new tool is a new branch in those two functions, plus optional documentation in the README.

## Try it

The triage detection and per-source breakdown ship in masstin v0.12.0. Pre-built binaries are on the [Releases page](https://github.com/jupyterj0nes/masstin/releases), so no Rust toolchain is required. Point masstin at any folder containing a mix of triage zips, forensic images and loose EVTX, and the new breakdown will tell you which events came from which source.

```bash
# Real-world example: parse a customer's evidence folder
masstin -a parse -d D:/incidents/2026-04-customer-x/evidence/ -o timeline.csv
```

If you spot a triage layout the detector misses, or a hostname pattern that fails to extract correctly, open an issue on the [masstin repo](https://github.com/jupyterj0nes/masstin/issues) with a (sanitised) sample filename. Adding new patterns is straightforward, and we want the detector to handle the variety of formats that show up in real cases.

---

## Related documentation

| Topic | Link |
|-------|------|
| Masstin main page | [masstin](/en/tools/masstin-lateral-movement-rust/) |
| docs/parsing.md, triage detection section | [`docs/parsing.md#triage-detection-and-per-source-breakdown`](https://github.com/jupyterj0nes/masstin/blob/main/docs/parsing.md#triage-detection-and-per-source-breakdown) |
| Custom parsers post (related v0.12 feature) | [Custom parsers + 9 YAML rules](/en/tools/masstin-custom-parsers/) |
| EVTX carving | [evtx-carving-unallocated](/en/tools/evtx-carving-unallocated/) |
| Forensic image parsing + VSS recovery | [masstin-vss-recovery](/en/tools/masstin-vss-recovery/) |
