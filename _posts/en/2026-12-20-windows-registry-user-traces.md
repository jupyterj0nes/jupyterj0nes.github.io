---
layout: post
title: "Per-user registry traces: MuiCache, RunMRU, RecentDocs, TrustRecords and others"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 80
lang: en
ref: windows-registry-user-traces
tags: [windows, registry, execution, artifacts]
description: "RunMRU, RecentDocs, MuiCache and related traces of interaction in NTUSER.DAT and UsrClass.dat."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

Explorer can retain a search in WordWheelQuery even when the file never existed. I separate searches, typed paths and recent documents before trying to reconstruct an open.

## Where they live

All paths are inside `NTUSER.DAT` (`C:\Users\<user>\NTUSER.DAT`) unless the table says `UsrClass.dat` (`C:\Users\<user>\AppData\Local\Microsoft\Windows\UsrClass.dat`).

| Trace | Key |
|-------|-----|
| MuiCache | `UsrClass.dat`: `Local Settings\Software\Microsoft\Windows\Shell\MuiCache` |
| RunMRU | `Software\Microsoft\Windows\CurrentVersion\Explorer\RunMRU` |
| RecentDocs | `Software\Microsoft\Windows\CurrentVersion\Explorer\RecentDocs` and one subkey per extension (`.pdf`, `Folder`) |
| TypedPaths | `Software\Microsoft\Windows\CurrentVersion\Explorer\TypedPaths` |
| WordWheelQuery | `Software\Microsoft\Windows\CurrentVersion\Explorer\WordWheelQuery` |
| Compatibility Assistant Store | `Software\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Compatibility Assistant\Store` |
| FeatureUsage | `Software\Microsoft\Windows\CurrentVersion\Explorer\FeatureUsage\<subkey>` (Windows 10 version 1903 and later) |
| RecentApps | `Software\Microsoft\Windows\CurrentVersion\Search\RecentApps\<GUID>` (Windows 10 versions 1607 to 1709) |
| CapabilityAccessManager | `Software\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\<capability>\NonPackaged\<program>`. The same structure exists in the SOFTWARE hive |
| Office TrustRecords | `Software\Microsoft\Office\<version>\<application>\Security\Trusted Documents\TrustRecords` |

## What they record

| Trace | Content | Time available |
|-------|---------|----------------|
| MuiCache | One value per program whose name Windows showed: `<path>.FriendlyAppName`, `<path>.ApplicationCompany`. The path is the full path of the executable | Key time only |
| RunMRU | Commands typed in the Run dialog (Win+R). Values `a`, `b`, `c`...; `MRUList` gives the order | Key time = newest entry |
| RecentDocs | Names of files and folders opened through Explorer. `MRUListEx` gives the order | Key time = newest entry, per subkey |
| TypedPaths | Paths typed in the address bar of Explorer. `url1` is the newest | Key time = newest entry |
| WordWheelQuery | Searches typed in the search box of Explorer | Key time = newest entry |
| Compatibility Assistant Store | One value per executable that the Program Compatibility Assistant tracked; the name is the full path | Key time only |
| FeatureUsage | Counters per application on the taskbar, in the subkeys `AppLaunch`, `AppSwitched`, `ShowJumpView`, `AppBadgeUpdated` | Key time only |
| RecentApps | Per application: `AppId`, `LaunchCount`, `LastAccessedTime` | `LastAccessedTime` (FILETIME), per application |
| CapabilityAccessManager | Per capability (`microphone`, `webcam`, `location`) and program: `LastUsedTimeStart`, `LastUsedTimeStop`. The key name is the path with `#` in place of `\` | Start and stop (FILETIME), per program |
| Office TrustRecords | One value per document the user trusted. The name is the path of the document. The data starts with an 8-byte FILETIME. The last 4 bytes are `FF FF FF 7F` when the user pressed **Enable Content** | Its own time, per document |

The important distinction is the last column. A registry key has a single last write time (the "key time"). When a list has ten entries and one time, **the time belongs only to the newest entry** (position 0). The other nine happened before, at an unknown moment.

## Separating searches from document activity

You can state:

- RunMRU: the user typed that exact command in the Run dialog.- TypedPaths, WordWheelQuery: the user typed that path or that search term.
- RecentDocs: the user opened a file with that name. The key has the name, not the folder.
- MuiCache, Compatibility Assistant Store: Windows handled a file at that full path in the user's session at some moment before the key's last write. In most cases the reason is that the program ran. MuiCache also lists DLLs whose description the shell read, so confirm with another artifact.
- CapabilityAccessManager: that program used the microphone, the camera or the location, from the start time to the stop time.
- TrustRecords with `FF FF FF 7F`: the user enabled the active content of that document. Macros could run from then on. Without that ending, the user only enabled editing.

You cannot state:

- A time for the entries that are not the newest in a list, or for each program in MuiCache, the Store and FeatureUsage.
- That something did not happen because it is absent. These lists are short and the user can clear them.

What affects them: all these keys are writable by the user. A process running as the user can delete values. Deleted values can remain in freed cells of the hive, in the transaction logs and in Volume Shadow Copies.

## Worked example

Four rows as caarea writes them (invented values):

```csv
"2026-11-03T09:08:11.220417Z","WS01","registry:runmru",0,"live","alice","","mstsc /v:198.51.100.20","explorer.exe","alice","",0,"List: RunMru, Position: Some(0), Key: Software\Microsoft\Windows\CurrentVersion\Explorer\RunMRU","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:08:11.220417Z","WS01","registry:runmru",0,"live","alice","","cmd","explorer.exe","alice","",0,"List: RunMru, Position: Some(1), Key: Software\Microsoft\Windows\CurrentVersion\Explorer\RunMRU","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:10:22.000000Z","WS01","registry:msoffice:trustrecords",0,"live","alice","","%USERPROFILE%/Downloads/invoice.docm","Word.exe","alice","",0,"Office: 16.0/Word Trusted Document / Macro Execution Enabled","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:16:05.731900Z","WS01","registry:capability_access",0,"live","alice","","C:\Users\alice\AppData\Local\Temp\update.exe","CapabilityAccessManager","alice","",0,"Used microphone (until 2026-11-03T09:19:30.118200Z)","Users/alice/NTUSER.DAT",,,,,
```

How to read them:

- Rows 1 and 2. Both carry the key's last write time. `Position: Some(0)` is the newest entry: alice typed `mstsc /v:198.51.100.20` at 09:08:11. `Position: Some(1)` is older: alice typed `cmd` at some moment before 09:08:11. Do not place row 2 at 09:08:11 in your report.
- Row 3. At 09:10:22 alice pressed Enable Content on `invoice.docm` in Word. The time is the record's own. If Word starts a child process right after, this row is the cause.
- Row 4. `update.exe`, in alice's Temp folder, used the microphone from 09:16:05 to 09:19:30. When there is no stop time, the text says `until still in use`.

## Reading the CAAREA rows

[caarea](/en/tools/caarea-execution/) reads every `NTUSER.DAT` and `UsrClass.dat`, replays the transaction logs and writes one row per entry:

| `artifact` | Row time |
|------------|----------|
| `registry:runmru`, `registry:recentdocs`, `registry:typedpaths`, `registry:wordwheelquery` | Key last write. The position is in `commandline`; only `Position: Some(0)` is dated by the row time |
| `registry:muicache`, `registry:pca_store`, `registry:featureusage` | Key last write; the text says `(key time)` |
| `registry:recentapps` | `LastAccessedTime` |
| `registry:capability_access` | `LastUsedTimeStart` |
| `registry:msoffice:trustrecords` | The record's own FILETIME; the key time if the record has none |

The entry (command, path, name, document) goes in `processname`.

```bash
caarea -d <folder> -o timeline.csv
```

## Quick reference

| Question | Trace | `artifact` |
|----------|-------|------------|
| What did the user type in Win+R | RunMRU | `registry:runmru` |
| Which path did the user type in Explorer | TypedPaths | `registry:typedpaths` |
| What did the user search for | WordWheelQuery | `registry:wordwheelquery` |
| Which files did the user open | RecentDocs | `registry:recentdocs` |
| Which executables were seen in the session | MuiCache, Store | `registry:muicache`, `registry:pca_store` |
| Which applications were used, with counters | FeatureUsage, RecentApps | `registry:featureusage`, `registry:recentapps` |
| Which program used microphone or camera | CapabilityAccessManager | `registry:capability_access` |
| Did the user enable macros | TrustRecords | `registry:msoffice:trustrecords` |

**References** · [RegistryPlugins](https://github.com/EricZimmerman/RegistryPlugins)
