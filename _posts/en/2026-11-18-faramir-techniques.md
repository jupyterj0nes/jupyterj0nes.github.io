---
layout: post
title: "faramir: every place it looks"
short: "The persistence techniques it checks, on Windows and Linux"
date: 2026-11-18 23:58:00 +0100
last_modified_at: 2026-12-25
category: tools
section: faramir
order: 20
lang: en
ref: tool-faramir-techniques
tags: [faramir, persistence, registry, services, com, winlogon, cron, systemd, dfir]
description: "The catalogue of what faramir checks: autostart keys, services, tasks, DLL hijacks, debuggers, shell extensions, credential providers and Linux persistence, with what each weighs in a real case."
comments: true
image: /assets/images/social/faramir.png
---
If you have a CSV row, paste its `artifact` value into the field note search. To start from an operating system or a family of techniques, open the [atlas](#atlas). Each dot links to one or more Faramir 1.0.4 field notes.

{% include faramir-route.html %}

Two notes for reading the tables:

- **ATT&CK** is MITRE's public catalogue of attack techniques. Each technique has an identifier, such as T1547.001, which you can look up at [attack.mitre.org](https://attack.mitre.org/) to see what it consists of.
- What is in `code type` is the name of the registry key or value (or of the file) that is checked. You do not need to know the full path: every row of the timeline says, in its last event column, which file and which key it was read from. The tables with no "Where" column are the ones that already name the place in the first.

First, a figure to get your bearings. In our lab's case (seven machines) 6,162 entries of 41 different kinds came out. This is how the most numerous are spread:

| Kind | Entries |
|---|---|
| Windows services | 2,745 |
| Service `ServiceDll` | 883 |
| Scheduled tasks (registry and XML) | 900 |
| systemd services, sockets and timers | 521 |
| Group Policy extension DLLs | 263 |
| Shell extensions | 211 |
| netsh helpers | 160 |
| Run keys | 6 |

Nearly 60 % of the entries are services and their DLLs. Run keys, which is where anyone looking by hand starts, are six entries in six thousand. What the lab planted was in one of those six and in one of the 900 tasks.

{% include faramir-atlas.html %}

In the window each of these places is a tile on its host, with its entries written out and what the hunt flagged first. This is the domain controller of a public case, The Stolen Szechuan Sauce; how to get there is in [the window, step by step](/en/tools/faramir-window/).

[![A domain controller in faramir's explorer: one tile per technique, with the services that echo into a named pipe, coreupdater.exe and a Run key that starts a hidden PowerShell at the top of theirs](/assets/images/faramir/explorer-host.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/explorer-host.webp)

A click on the name of a tile opens the technique as a list of everything the host has for it:

{% include clip.html tool="faramir" name="s407-technique" %}

The Linux techniques further down are tiles of the same kind. The arrow keys go from host to host:

{% include clip.html tool="faramir" name="s408-next-host" %}

## Autostart

What runs at power-on or at logon, with no further conditions.

| What | Where | ATT&CK |
|---|---|---|
| Run, RunOnce, RunEx, RunOnceEx keys | HKLM, the 32-bit view and every user profile | T1547.001 |
| Startup folders | The files in each Startup folder | T1547.001 |
| Redirected Startup folder | `Shell Folders` pointing the folder somewhere else | T1547.001 |
| `Policies\Explorer\Run` | The policy Run key | T1547.001 |
| Active Setup | `StubPath` | T1547.014 |
| Screensaver | `SCRNSAVE.EXE` per user | T1546.002 |
| `Windows\Load` and `Windows\Run` | Explorer's legacy keys | T1547 |
| `cmd.exe` AutoRun | Runs every time a console is opened | T1546 |
| PowerShell profiles | Every `*profile.ps1` | T1546.013 |
| Windows Terminal | `startOnUserLogin` | T1547 |

## Logon and credentials

Places loaded inside the logon process. Whoever settles here usually sees passwords.

| What | Where | ATT&CK |
|---|---|---|
| Winlogon | `Userinit`, `Shell`, `mpnotify`, `Notify` | T1547.004 |
| Logon script | `UserInitMprLogonScript` | T1037.001 |
| LSA packages | Authentication, security and notification | T1547.002, T1556.002 |
| Security providers | SSP DLLs beyond the stock ones | T1547.005 |
| Network providers | `NetworkProvider\Order` and each one's DLL | T1556.008 |
| Credential providers | Those that are not Microsoft's | T1556 |
| Remote desktop | `InitialProgram`, `StartupPrograms` | T1547 |
| Safe mode | `AlternateShell` | T1547 |
| Winlogon, the other values | `Taskman`, `VMApplet`, `AppSetup`, `GinaDLL`, `System`, `UIHost` | T1547.004 |
| Accessibility tools of the logon screen | `Accessibility\ATs`: what each tool starts (`StartExe`) | T1546.008 |
| Plugins of a domain controller, DNS and lsass | `DirectoryServiceExtPt`, `LsaDbExtPt`, `ServerLevelPluginDll`, `LsaExtensionConfig` | T1547.008, T1574 |

## Services and tasks

| What | Where | ATT&CK |
|---|---|---|
| Services | `ImagePath` of every service in the active ControlSet | T1543.003 |
| Service DLL | `ServiceDll`, on the service and in `Parameters` | T1543.003 |
| Failure command | `FailureCommand`: what runs if the service crashes | T1543.003 |
| Scheduled tasks | The registry cache and the XML on disk | T1053.005 |
| `BootExecute` | What runs before Windows starts | T1542.003 |
| Group Policy scripts | Startup, shutdown, logon and logoff | T1037.001 |
| BITS jobs | The BITS queue (`qmgr.db`): the program a job runs when it ends, and the jobs that only download | T1197 |
| WMI event subscriptions | The WMI repository (`OBJECTS.DATA`): what a consumer runs and the query that starts it | T1546.003 |
| Telemetry controller | `AppCompatFlags\TelemetryController`: commands the Compatibility Appraiser runs as SYSTEM | T1053.005 |
| Boot verification program | `BootVerificationProgram\ImagePath` and `ServiceControlManagerExtension` | T1547 |
| [IIS modules](/en/artifacts/faramir/windows-iis-modules/) | Registration and activation of native or managed modules. Check the effective application scope. | T1505.004 |
| [IIS handlers](/en/artifacts/faramir/windows-iis-handlers/) | Path and verb mappings to request handlers. Historical copies can retain removed entries. | T1505.004, T1505.003 |
| [ASP.NET machineKey](/en/artifacts/faramir/windows-iis-machine-key/) | Explicit validation or encryption settings. Check the configuration scope. | T1606¹ |

¹ Faramir maps this setting to T1606. An explicit key alone cannot establish forgery.

## DLLs someone else loads for you

They run nothing by themselves: they get a legitimate process to load a DLL.

| What | ATT&CK |
|---|---|
| `AppInit_DLLs` (honouring whether it is enabled) | T1546.010 |
| `AppCertDlls` | T1546.009 |
| COM hijacking: `InprocServer32` and `LocalServer32` in the user's classes | T1546.015 |
| COM `TreatAs` redirects | T1546.015 |
| Shell extensions: BHOs, context menus, icon overlays | T1546.015 |
| netsh helpers | T1546.007 |
| Print monitors | T1547.010 |
| W32Time time providers | T1547.003 |
| Group Policy extensions | T1547 |
| `hhctrl.ocx` and the CHM helper | T1546.015 |
| .NET `COR_PROFILER`, `CORECLR_PROFILER` and `APPDOMAIN_MANAGER_ASM` / `APPDOMAIN_MANAGER_TYPE` | T1574.012, T1574.014 |
| App Paths | T1546 |
| `ShellServiceObjectDelayLoad` | T1547 |
| Natural language DLL override: `StemmerDLLPathOverride`, `WBDLLPathOverride` | T1546 |
| Print processors other than `winprint.dll` | T1547.012 |
| Winsock `AutodialDLL` | T1574 |
| Winsock providers: `Protocol_Catalog9`, `NameSpace_Catalog5` | T1546 |
| AMSI providers other than Windows Defender | T1546 |
| Codecs and media drivers: `Drivers32` | T1546 |
| `Font Drivers` | T1547 |
| Performance counter DLLs: `Performance\Library` | T1546 |
| MSDTC Oracle libraries: `MSDTC\MTxOCI` | T1574.001 |
| Disk Cleanup handlers: `Explorer\VolumeCaches` | T1546 |

## Debuggers

Windows lets you say "when this program starts, launch this other one first". Meant for debugging; perfect for staying.

| What | ATT&CK |
|---|---|
| Image File Execution Options: `Debugger` | T1546.012 |
| `SilentProcessExit`: `MonitorProcess` | T1546.012 |
| `AeDebug` | T1546 |
| WER hang debugger | T1546 |
| Application shims: `AppCompatFlags\InstalledSDB` and `Custom` | T1546.011 |
| .NET managed debugger: `DbgManagedDebugger` | T1546 |

The classic case is a `Debugger` on `sethc.exe`: five presses of Shift at the logon screen and a console opens as SYSTEM.

## Applications

| What | ATT&CK |
|---|---|
| File associations that are not the stock ones (`exefile`, `batfile`, `txtfile`…) | T1546.001 |
| Office and Outlook add-ins, Excel XLLs | T1137.006 |
| Browser extensions: forced by policy and those of each Chromium and Firefox profile, with their origin and risky permissions | T1176 |
| Office test DLL: `Office test\Special\Perf` | T1137.002 |
| Outlook home pages (`WebView`, `Today`) and `LoadMacroProviderOnBoot` | T1137.004, T1137 |

## Linux

On an image with ext4 or XFS, a mounted root or a UAC triage.

| Area | What it checks |
|---|---|
| Scheduled | `crontab`, `cron.d`, user crontabs, `cron.hourly` to `cron.monthly`, anacron |
| systemd | Services, timers, sockets, paths, generators |
| Shell and session | `/etc/profile`, `profile.d`, `bashrc`, `zshrc`, `rc.local`, XDG autostart |
| Access | `authorized_keys`, `AuthorizedKeysCommand`, `ForceCommand`, sudoers with `NOPASSWD` and `Defaults` overrides, `pam_exec`, a misplaced `pam_permit`, PAM modules loaded from a custom path |
| Kernel and libraries | `ld.so.preload`, modules loaded at boot, modprobe `install` commands, udev `RUN` actions |
| Packages | APT hooks |
| `at` | Jobs in the spool of `at` (`/var/spool/at`), each with what it runs, for whom and when |
| Boot, login and network scripts | SysV init scripts (`/etc/init.d`), `update-motd.d`, NetworkManager dispatcher, ifupdown and dhclient hooks, `/etc/ssh/sshrc` and `~/.ssh/rc`, X session scripts (`.xprofile`, `.xsession`, `.xinitrc`) |
| Accounts | Accounts of `/etc/passwd` with UID 0 that are not root |
| Linker and kernel helpers | Folders added in `ld.so.conf`; `kernel.core_pattern` piped to a program, `kernel.modprobe` and `kernel.hotplug` set in a sysctl file |
| logrotate | The scripts (`postrotate`, `prerotate`…) of `/etc/logrotate.conf` and `/etc/logrotate.d` |
| polkit | Rules that answer yes: `.rules` files that return `polkit.Result.YES`, `.pkla` sections with `Result…=yes` |
| Package plugins | The Python plugins of dnf and yum |
| git | Hooks that are not git's samples; configuration keys that make git run a program (`core.hooksPath`, `core.fsmonitor`, `core.sshCommand`, aliases that start with `!`) |
| Python | Lines of a `.pth` file in `site-packages` that start with `import` |
| Boot loader | `init=` and `rdinit=` on the kernel command lines of GRUB |
| initramfs | What `/boot/initrd.img-*` holds: the scripts it runs, an `ld.so.preload` inside it, a file given twice with different contents |
| Live state | Processes running a deleted binary, execution from `/tmp` |
| Browsers | Chromium and Firefox extensions of each profile, and those a policy forces |

To read a Linux machine's whole configuration, and not only what persists, there is [etcdump](/en/tools/etcdump-linux-configuration/).

## What is no longer there

Every technique above is also looked for in what was deleted:

- **Free cells of the hives.** Deleted keys and values, put back on their path and run through the same checks.
- **Shadow copies.** What was in a snapshot and is not on the live volume.
- **The ext4 journal.** Files deleted or rewritten in Linux's persistence locations.
- **`--carve`.** Whole hives recovered from the bytes of the image.
- **Registry transaction logs.** The earlier data of a value, and keys and values the hive no longer has.
- **Files deleted from NTFS.** Scheduled tasks, Startup entries and Group Policy scripts: read from the `$MFT` record, named from the folder index, dated from the change journal and `$LogFile`.
- **Event logs.** Services installed (7045, 4697), tasks created, updated or deleted (4698, 4702, 4699) and WMI consumers bound to a filter (5861) that the system no longer has; with `--carve`, also from event log chunks that are in no log any more.

In the lab's case that was 44 deleted persistence entries and 3 that were only in the shadow copy. That is far fewer than the deleted keys recovered from a hive, because most of those keys are not persistence locations.

## Running only a part

Each technique is an action that can be run on its own, by putting its name at the end:

```bash
faramir -f disk.E01 -o tasks.csv get-scheduled-tasks
faramir -d triage/ -o linux.csv get-linux-persistence
```

With no action, it runs them all. Every action starts with `get-` and is named after what it checks: `get-run`, `get-windows-services`, `get-com-hijacking`. `faramir --help` gives the full list, and the table that pairs each technique with its action is in [`docs/techniques.md`](https://github.com/jupyterj0nes/faramir/blob/main/docs/techniques.md) on GitHub.

## What it does not check

- **Firmware and boot.** Nothing below the operating system: neither UEFI nor the boot sector. On Linux it does read `init=` in GRUB's kernel command lines and what the initramfs holds.
- **macOS.**

The code and the full documentation are on [GitHub](https://github.com/jupyterj0nes/faramir).
