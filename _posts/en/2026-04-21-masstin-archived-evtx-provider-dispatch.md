---
layout: post
title: "Archived EVTX: why your masstin timeline was empty and how Provider.Name dispatch fixes it"
date: 2026-04-21 07:00:00 +0100
category: tools
section: masstin-read
order: 50
lang: en
ref: tool-masstin-archived-evtx
tags: [masstin, evtx, provider, archived, dfir, parse, tools]
description: "Windows rotates full Security.evtx into Security-YYYY-MM-DD-HH-MM-SS.evtx archives. Renamed EVTX, operator-extracted files, and third-party tooling break masstin's old filename-based dispatcher silently. This is how masstin now dispatches by Provider.Name from the XML and accepts anything with a known provider, verified end-to-end against the upstream evtx crate's own test fixtures."
comments: true
image: /assets/images/social/masstin.png
---

## The silent failure

A colleague pointed me at `D:\evidence\archive\`, which held two zip files:

```
Security-2026-04-17-02-09-25.zip
Security-2026-04-17-02-47-33.zip
```

Both are ~80 KB, and each contains a single EVTX of the same name. This is Windows doing its thing: when the Security event log fills up and the channel is configured for *"Archive the log when full, do not overwrite events"*, Windows rotates the active `Security.evtx` into `C:\Windows\System32\winevt\Logs\Archive\Security-<YYYY-MM-DD-HH-MM-SS>.evtx` and opens a fresh one. On any busy Domain Controller, Exchange server or terminal farm you will find dozens of these, and they are the difference between a 2-hour forensic window and two months of history.

Point masstin at them:

```bash
masstin -a parse -d D:/evidence/archive/ -o timeline.csv
```

Output:

```
  [1/3] Searching for artifacts...
        2 EVTX artifacts found inside 2 of 2 compressed archives
        => 2 EVTX artifacts found total

  [2/3] Processing artifacts...

  [3/3] Generating output...

  ──────────────────────────────────────────────────
  Artifacts parsed: 0
  Skipped: 2 (no relevant events found in file)
  Events collected: 0
```

Zero events, with no warning about corrupt files and no error exit code: a silent discard with the unhelpful phrase *"no relevant events found in file"*.

The bug had been there for a while and I caught it on a real case. What follows explains why it happened and the one-line fix that rescued the timeline.

---

## Where the events went

Masstin's EVTX parser did two things on every file it found:

1. The walker recurses every directory, opens every `.zip` and lists every `.evtx` inside. It works the same with nested ZIPs (triage packages, collector output, whatever). This part was fine: the `2 EVTX artifacts found` line is the walker reporting success.
2. The dispatcher looks at the filename and routes to the right parser based on an exact string match.

In plain words: masstin decided how to read each EVTX by the file's name. If the name was not exactly one of those it knew, it dropped the file without a word.

The dispatcher looked like this (you do not need to know Rust: each line says "if the file is called this, read it with this parser"):

```rust
match file_name.as_str() {
    "Security.evtx" => parse_security_log(...),
    "Microsoft-Windows-SMBServer%4Security.evtx" => parse_smb_server(...),
    "Microsoft-Windows-SmbClient%4Security.evtx" => parse_smb_client(...),
    "Microsoft-Windows-TerminalServices-RDPClient%4Operational.evtx" => parse_rdp_client(...),
    // ... ~10 more canonical names ...
    _ => Vec::new(),    // ← everything else silently discarded
}
```

`Security-2026-04-17-02-09-25.evtx` is not `Security.evtx`. The match falls through to the `_` arm, returns an empty vector, the file is marked as *"no relevant events found"* and skipped. The same happens to any EVTX an operator renamed for any reason: timestamped copies, `hostname_Security.evtx`, `Security_DC01_2025-01-15.evtx`, extracts from third-party tooling that adds a prefix or a suffix.

The tests masstin had internally used canonical names, so nothing caught this. The first time I noticed was the case above, a real production incident where a rotation had happened hours before the memory capture and the only record of the attacker's initial 4624 was inside one of those archive files.

---

## The fix: dispatch by Provider.Name instead of by filename

An EVTX file carries more information inside than its name. Every record of an EVTX carries a complete XML `System` block with provider metadata:

```xml
<System>
  <Provider Name="Microsoft-Windows-Security-Auditing" Guid="..."/>
  <EventID>4624</EventID>
  <Computer>DC01.example.corp</Computer>
  ...
</System>
```

The `Provider.Name` field is canonical and immutable: Microsoft generates it from the channel's own manifest. A `Security-2026-04-17-02-09-25.evtx` archived by the retention policy still carries `Microsoft-Windows-Security-Auditing` inside. An operator who renames the file to `Customer-ABC_Security.evtx` cannot change it. And if Velociraptor, KAPE or a forensic triage script extracts it, the provider is still the same.

In plain words: masstin now opens the file, looks at which provider wrote its events and picks the parser from that, whatever the file is called.

So the dispatcher stops looking at the filename. It reads the second record, extracts `Provider.Name` and routes on that:

```rust
match provider.as_str() {
    "Microsoft-Windows-Security-Auditing"      => parse_security_log(...),
    "Microsoft-Windows-SMBServer"              => parse_smb_server(...),
    "Microsoft-Windows-SMBClient"              => parse_smb_client(...),
    "Microsoft-Windows-TerminalServices-ClientActiveXCore" => parse_rdp_client(...),
    "Microsoft-Windows-RemoteDesktopServices-RdpCoreTS"    => parse_rdpkore(...),
    "Microsoft-Windows-WinRM"                  => parse_winrm(...),
    "Microsoft-Windows-WMI-Activity"           => parse_wmi(...),
    // ...
    _ => Vec::new(),    // genuine unknown provider, we have no parser
}
```

A note of internal history, which you can skip: the fix was already written, but only one mode used it. The `parse_unknown()` function had existed in the codebase for a while, gated behind a `MASSIVE_MODE` atomic so only the mode that walks a whole evidence folder used it. The reasoning was caution: keep the plain EVTX path strict and predictable, let the aggressive fallback live behind the *"off-the-leash"* flag. In practice that meant a folder of EVTX silently lost its archived logs, while the same files inside a full evidence folder were picked up. That was a distinction no user could reasonably be expected to guess without reading the source.

The same case, re-run now with the command unchanged:

```bash
masstin -a parse -d D:/evidence/archive/ -o timeline.csv
```

```
  [1/3] Searching for artifacts...
        2 EVTX artifacts found inside 2 of 2 compressed archives
        => 2 EVTX artifacts found total

  [2/3] Processing artifacts...

  [+] Lateral movement events grouped by source (2 sources):
        => [ARCHIVE]  archive/Security-2026-04-17-02-09-25.zip  (76 events total)
        => [ARCHIVE]  archive/Security-2026-04-17-02-47-33.zip  (169 events total)

  [3/3] Generating output...
  Artifacts parsed: 2
  Events collected: 245
```

With the same bytes on disk and the same command, 245 events are recovered instead of 0.

[![The check in the lab: a Security.evtx renamed the way Windows auto-archiving leaves it (Archive-Security-date.evtx) is read just like the original, with its 1,255 events.](/assets/images/terminal/arch.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/terminal/arch.webp)

<p class="video-cap">The check in the lab: a Security.evtx renamed the way Windows auto-archiving leaves it (Archive-Security-date.evtx) is read just like the original, with its 1,255 events.</p>

---

## Test against the upstream fixtures

Three words before going on: a *crate* is a Rust library, *upstream* is that library's original project, and *fixtures* are the sample files a project uses in its tests.

The best validation for a parser is running it against the test fixtures that the underlying parser's own authors use. Masstin depends on the `evtx` crate by [omerbenamram](https://github.com/omerbenamram/evtx), and that crate ships a `samples/` directory with real and intentionally malformed EVTX files for its own test suite. Many of them have non-canonical names: `security_big_sample.evtx`, `2-system-Security-dirty.evtx`, `post-Security.evtx`, `Security_short_selected.evtx`, `Security_with_size_t.evtx`, `security_bad_string_cache.evtx` and so on. That is the class of filenames the old dispatcher would drop.

I ran a quick test with the public release binary `masstin-v0.14.0-macos` (pre-fix) and with a build of `main` after the fix, both pointed at the same directory of `omerbenamram/evtx` samples:

| Build | Artifacts parsed | Events collected | CSV size |
|-------|-----------------:|-----------------:|---------:|
| v0.14.0 release (filename-strict) | 0 | 0 | 180 B (header only) |
| main after fix (Provider.Name) | 9 | 11,819 | 2.3 MB |

The release binary silently discards every one of those fixtures. The new binary parses nine of them, the ones with providers masstin knows. The remaining eighteen are logs that have nothing to do with lateral movement (CAPI2, HelloForBusiness, Shell-Core, etc.), and for those the dispatcher returns an empty vec, which is correct.

Note the dirty/broken fixtures: `2-system-Security-dirty.evtx` (intentional chunk corruption), `security_bad_string_cache.evtx` (intentional broken string cache) and `sample-with-irregular-bool-values.evtx` (intentional bad bool encoding). The Provider.Name dispatcher extracts events from them without trouble, because the same hardening that protects carving from malformed chunks protects this path too.

---

## What gets parsed and what doesn't

The dispatcher now accepts any EVTX whose `Provider.Name` matches one of the channels masstin knows:

| Provider.Name | Parser | Typical channel / filename |
|---------------|--------|----------------------------|
| `Microsoft-Windows-Security-Auditing` | `parse_security_log` | `Security.evtx`, `Security-<ts>.evtx` (archived) |
| `Microsoft-Windows-SMBServer` | `parse_smb_server` | `Microsoft-Windows-SMBServer%4Security.evtx` |
| `Microsoft-Windows-SMBClient` | `parse_smb_client` | `Microsoft-Windows-SmbClient%4Security.evtx` |
| `Microsoft-Windows-TerminalServices-ClientActiveXCore` | `parse_rdp_client` | `...TerminalServices-RDPClient%4Operational.evtx` |
| `Microsoft-Windows-TerminalServices-RemoteConnectionManager` | `parse_rdp_connmanager` | `...RemoteConnectionManager%4Operational.evtx` |
| `Microsoft-Windows-TerminalServices-LocalSessionManager` | `parse_rdp_localsession` | `...LocalSessionManager%4Operational.evtx` |
| `Microsoft-Windows-RemoteDesktopServices-RdpCoreTS` | `parse_rdpkore` | `...RdpCoreTS%4Operational.evtx` |
| `Microsoft-Windows-WinRM` | `parse_winrm` | `Microsoft-Windows-WinRM%4Operational.evtx` |
| `Microsoft-Windows-WMI-Activity` | `parse_wmi` | `Microsoft-Windows-WMI-Activity%4Operational.evtx` |

An EVTX whose provider is none of the above (`Application.evtx`, `System.evtx`, Sysmon, every third-party ETW channel) still returns an empty vec. Those are out of scope for a lateral movement tracker, and their providers match nothing in the table.

In practice it comes out like this:

| Kind of file | What happens |
|---|---|
| Archived logs (`Security-<YYYY-MM-DD-HH-MM-SS>.evtx` in `winevt/Logs/Archive/`) | Parsed correctly |
| Operator-renamed copies (`Security_DC01_2025-01-15.evtx`, `Customer-ABC_Security.evtx`) | Parsed correctly |
| Third-party extraction output (Velociraptor re-zipped dumps, KAPE `hostname_Security.evtx` per-machine layouts, custom triage collectors) | Parsed correctly |
| Sysmon and other non-LM providers | Still skipped (not masstin's job) |

---

## When to worry about the extra work

The fallback is cheap: it reads the second record of each unknown-name file to learn the provider, then routes. If the provider is unknown too, the file is skipped immediately, without parsing the rest of the records. For a massive directory tree full of unrelated EVTX (an Application.evtx per machine, for example), the overhead is in microseconds per file.

If you want the old strict behavior, for speed on a huge tree where you already know the canonical files are in a specific place, point `-d` straight at `winevt/Logs`. The walker only opens files with `.evtx` or `.zip` extensions to begin with, so a targeted path makes the whole pipeline proportional to the target's size.

```bash
# Scope to the canonical folder only, equivalent to the old strict behavior
masstin -a parse -d /evidence/C/Windows/System32/winevt/Logs -o timeline.csv

# Include archived logs as well
masstin -a parse -d /evidence/C/Windows/System32/winevt/Logs \
                          -d /evidence/C/Windows/System32/winevt/Logs/Archive \
                          -o timeline.csv
```

---

## Where the fix is and how to tell if it affected you

1. If you ever pointed masstin at a rotated-log archive, a KAPE extract per hostname or a Velociraptor offline collector dump and saw `Events collected: 0`, what you saw was this bug: the timeline was not empty.
2. The fix is in `main` (commit [`9419c95`](https://github.com/jupyterj0nes/masstin/commit/9419c95)) and in every version since 1.0.0. The commit is a one-liner: it removes the `MASSIVE_MODE` gate and calls `parse_unknown` unconditionally.
3. Every kind of evidence goes through the same EVTX dispatch: `masstin -a parse` reads files, folders with recursive zips, forensic disk images (NTFS `winevt/Logs` + VSS) and triage packages in one pass.
4. The canonical test for any EVTX parser's robustness is a run against `github.com/omerbenamram/evtx/samples/`, and it is worth keeping at hand.

If you're investigating a case right now and masstin seemed to see nothing, re-run it with version 1.0.0 or later (`masstin --version` tells you which one you have). The bytes on disk are the same, but the timeline probably won't be.

---

## Related documentation

| Topic | Link |
|-------|------|
| Masstin main page | [masstin](/en/tools/masstin-lateral-movement-rust/) |
| EVTX carving from unallocated | [EVTX carving](/en/tools/evtx-carving-unallocated/) |
| CSV format and event classification | [CSV format](/en/tools/masstin-csv-format/) |
| Security.evtx artifacts | [Security.evtx](/en/artifacts/security-evtx-lateral-movement/) |
| Triage detection | [triage detection](/en/tools/masstin-triage-detection/) |
