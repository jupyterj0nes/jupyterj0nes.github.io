---
layout: post
title: "AD DFIR Lab, Part 8. A Day in the Realm: Generating Two Years of Historical Noise"
date: 2026-04-13 18:30:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part8-historical-noise/
lang: en
ref: case-ad-dfir-lab-part8
tags: [dfir, lab, active-directory, forensics, python, proxmox]
description: "Two years of synthetic corporate activity on top of a clean AD: backward clock travel, a planner with one iteration per day, Spanish calendar profiles with vacations and narrative events, three gotchas (the wlms.exe shutdown, Linux clock drift and invisible night-shift personas), and a final regeneration covering 7 VMs across 3 domains."
comments: true
---

*This is Part 8 of the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. Here a sterile snapshot, `clean-ad`, becomes `noisy-ad-2years`, a dataset that looks like a domain a company has been using for two years.*

This part is a build diary and not a step-by-step procedure: it tells what was designed, what failed and how it was fixed, in the order it happened. The scripts live in `/root/lab/phase10` on the server, the directory the run is launched from further down. What gets built here is the scaffolding and a first version with 11 human personas and minimal activity. What is missing is under "What is left to do".

This is the vocabulary that keeps coming up:

| Term | What it means |
|---|---|
| Persona | A simulated user, with a schedule, vacations, and hire and leave dates |
| Round | A batch of activity inside one simulated day. Each day has 1 to 4 |
| Participant | A (VM, persona) pair inside a round |
| Stub | Filler activity. Instead of real user work, each participant only writes a marker file and a line in `heartbeat.log` |
| Marker (or sentinel marker) | The small file each participant leaves behind. It proves that round ran on that VM with that date |
| Checkpoint | The JSON file where progress is saved so the run can resume |
| Hook | The place in the code where real activity will be plugged in later |
| Drift | How far a VM's clock strays from real time |
| Ephemeral | The mode in which phase10 keeps its state in a temporary directory instead of the main checkpoint |

## Why the lab needs background noise

A DFIR lab that only has attacks, with no baseline noise, is good for teaching but not for training. An actual investigation is 95% normal user activity and 5% attack signal hidden inside it, and what you train is seeing that signal through the noise. If the only events on a DC come from the four domain admins the lab author seeded and the one Kerberoast test they ran, everything stands out and everything looks suspicious, because nothing else is happening.

That is what Phase 10 is for. It generates two years of simulated corporate history across the entire forest: DC logons from fifty users with realistic schedules, file creations on file shares, browser history, MSSQL sessions, scheduled tasks, prefetch, user shellbags, everything a two-year-old domain should have. The end state is a `noisy-ad-2years` snapshot that sits alongside `clean-ad`.

The mechanism is clock travel. For each simulated day, phase10 rolls every VM's clock back to that date, runs a batch of activity so Windows stamps its log events with it, steps the clock forward one day and repeats, walking from two years ago up to today. Freezing the clock in the past has a bonus: the run doesn't burn the Windows evaluation licenses, which only count real elapsed time.

Each of the two snapshots has its own use:

| Snapshot | What it's for |
|---|---|
| `clean-ad` | Learning what each TTP looks like in isolation. No distractions, deterministic |
| `noisy-ad-2years` | Realistic threat hunting. The same Kerberoast, but hidden among 700+ days of legitimate 4769 events from dozens of users |

## The design constraints

These are the constraints that drove the design.

Two years must look like two years, not like 730 copies of the same day. Weekends, holidays, puentes, August vacation, Christmas week, quarter-end, new hires, people leaving, maternity leave, schedule changes from promotions: all of it has to show in the resulting EVTX.

It has to be idempotent and resumable. The run takes many hours and will fail: Kerberos will time out, guest agents will hang, the host will hiccup. Every stage has to be crash-safe and every re-run has to pick up exactly where it left off.

It can't touch the eval licenses. The lab runs on Windows evaluation ISOs, and a 10-hour run that burns 10 hours of eval time is a disaster. Clock travel gives this for free, *in theory*.

And the VMs have to agree with each other. When the simulation says "it's 2024-10-15 09:23" for round N, all VMs must agree on that clock, otherwise Kerberos tickets from the future will invalidate everything.

## The unit is one calendar day

My first sketch was a `step_days = 4` plan: 182 iterations, each one setting the clock to a fake date 4 days ahead of the previous one. It was cheaper, but a forensic analyst would spot it at a glance:

```
Sysmon events by day:
2024-04-13 → 47
2024-04-17 → 52
2024-04-21 → 49
2024-04-25 → 51
(nothing in between)
```

As soon as anyone runs `Group-Object { $_.TimeCreated.Date }`, the periodic pattern gives it away as synthetic. No company works in 30-second bursts every four days.

So I dropped that and rebuilt the model with one iteration per calendar day. That is 730 days, from 2024-04-13 to 2026-04-12, all of them executed and each with a *profile* derived from the calendar:

```yaml
workday_high:     4 rounds, 100% intensity    # quarter-end, deadlines
workday_normal:   3 rounds,  70% intensity    # regular Mon-Fri
workday_low:      2 rounds,  40% intensity    # Friday afternoon, puentes
weekend:          1 round,   10% intensity    # nightly backup + on-call
holiday:          1 round,    5% intensity    # automated jobs only
summer_reduced:   2 rounds,  25% intensity    # all of August
winter_holidays:  1 round,   10% intensity    # Dec 22 → Jan 2
```

Each round picks a random timestamp within a target hour range, with ±45 minutes of jitter, so two consecutive workday_normal days never land at the same time. Inside a round, activity runs for 30-60 real seconds while the clock advances on its own from the round's start time. A burst of events therefore gets timestamps T, T+1s, T+3s, T+42s, which look like a user session and not like a pile of events fired in the same second.

Holidays are executed too. Christmas Day is not skipped: it fires a round at 04:11 UTC with a single participant (the automated backup job), which produces one event in the EVTX. The analyst scrolling through the timeline sees a valley on Dec 25, not a gap. A gap is a red flag, whereas a valley is what a company's logs look like.

The same goes for each persona. Catelyn Stark (the HR user) has maternity leave from 2025-04-20 to 2025-10-15 in her persona YAML. During those six months her `active_on(date)` returns False and the planner emits no participant with her name on any VM. Her last logon event is visible in the DC Security log and her return shows up six months later. Anyone running `last-login-per-user.ps1` sees that story as it is.

## The Spanish calendar

The narrative is that of a Spanish company, so the holidays are Spain's national ones:

```yaml
- 2024-05-01 Día del Trabajador
- 2024-08-15 Asunción
- 2024-10-12 Fiesta Nacional
- 2024-11-01 Todos los Santos
- 2024-12-06 Constitución
- 2024-12-08 Inmaculada
- 2024-12-25 Navidad
- 2025-01-01 Año Nuevo
- 2025-01-06 Reyes
- 2025-04-18 Viernes Santo
... etc
```

On top of that come two seasonal blocks (all of August reduced, and Dec 22 to Jan 2 reduced) and automatic detection of "puentes": Mondays preceded by a holiday weekend and Fridays followed by one. A day that's a puente gets degraded to `workday_low` with 40% intensity.

This is the histogram that comes out for a two-year run:

```
workday_normal       432
weekend              181
summer_reduced        60
holiday               20
winter_holidays       20
workday_low           11
workday_high           6
```

## Personas with narrative

The validation roster is six users (the full 46-user GOAD set gets plugged in once the mechanics are proven). Each persona has a base schedule and start and end employment dates, and can have vacations and schedule changes on specific dates:

```yaml
- id: jon.snow
  role: SysAdmin
  workstation: 106
  schedule: {start: 9, end: 18}
  workdays: [mon, tue, wed, thu, fri]
  vacations:
    - {start: "2024-08-05", end: "2024-08-23"}     # summer off
    - {start: "2025-12-22", end: "2026-01-05"}     # christmas off

- id: samwell.tarly
  role: Developer
  linux_host: 107
  active_from: "2024-09-01"                         # hired mid-window
  ...

- id: stannis.baratheon
  role: Compliance
  active_to: "2025-09-15"                           # left the company

- id: catelyn.stark
  role: HR
  vacations:
    - {start: "2025-04-20", end: "2025-10-15"}      # maternity leave

- id: arya.stark
  role: Developer
  schedule: {start: 22, end: 26}                    # night shift (22→02)
  schedule_changes:
    - from: "2025-10-16"
      schedule: {start: 10, end: 19}                # promoted → day shift
```

This is the *narrative layer*. Each of these patterns leaves a forensic fingerprint you can search for:

| Pattern | Fingerprint |
|---|---|
| New hires | samwell's first 4624 on DC01 is at 2024-09-02 10:14, and nothing of him exists before that. A "first seen" query shows him in the right month |
| Departures | stannis's last Security event is on 2025-09-15 around 17:00. After that date his user account is still in AD but never authenticates. `(Get-ADUser stannis -Properties LastLogonDate).LastLogonDate` gives you the exact leaving date |
| Maternity leave | catelyn generates events from 2024-04-13 until the leave starts (2025-04-20), then nothing, then events again from 2025-10-16 onwards, the day after the leave ends. That is six months of silence |
| Promotion | arya generates 22:00-02:00 events on LNX01 from 2024-04 to 2025-10-16, and 10:00-19:00 events from then on. Her schedule shifts on a single day and for good |

## The orchestrator

`phase10.py` runs on the Proxmox host. Every VM is reached via `qm guest exec` (virtio-serial), which doesn't depend on the clock. SSH and WinRM would break as soon as the clock crosses a certificate validity window, but virtio-serial doesn't care what the wall clock says.

The state model has three levels:

```
run
└── days[]                 # 730 entries, one per calendar day
    └── rounds[]           # 1-4 per day, depending on profile
        └── participants[] # (vm, persona) work units
```

Each level has `status ∈ {pending, in_progress, done, failed}`. The checkpoint is a single JSON file that gets rewritten (atomically, via `tmp + os.replace + fsync`) after every transition. A crash leaves the previous valid checkpoint intact. A resume reads the checkpoint, finds the first `!done` day, inside it the first `!done` round, and in that round starts at the first `!done` participant. That way it picks up right where it died.

The main loop wraps every `qm guest exec` in a retry with exponential backoff. SIGINT and SIGTERM route through a signal handler that calls `emergency_restore()`, which re-enables NTP and forces a sync on every VM before the process exits. No VM is left stranded in 2024.

## Per-VM parallelism inside each round

The first version of the loop iterated VMs sequentially inside each round. For a workday_normal with 3 rounds × 5 participants each, that is 15 sequential `qm guest exec` calls, about ~60 seconds per day. Extrapolated, 730 days × 60s comes to 12+ hours for the full run.

Within a round, participants on different VMs are independent: different clocks, different activity payloads, no shared state. Participants on the same VM share a clock and must still run sequentially. The refactor groups pending participants by VM and fans out one worker thread per VM:

```python
with ThreadPoolExecutor(max_workers=len(by_vm)) as executor:
    futures = [executor.submit(_run_vm_in_round, vmid, parts)
               for vmid, parts in by_vm.items()]
    for future in as_completed(futures):
        status, _vm, detail = future.result()
```

Another optimization came out of that. All participants in a given round on a given VM share the same timestamp, so a single `disarm + set_clock` per VM per round is enough, instead of one per participant. That cut another ~30% off the round time.

Checkpoint writes are wrapped in a `threading.RLock` to keep mutations coherent under concurrent access. The RLock is reentrant because some methods (e.g. `mark_day_failed`) call other locked methods, which would deadlock on a plain Lock.

The final ETA on a fresh run is ~9-10 hours, not the 4-5 I had worked out too optimistically. The floor per round is set by the slowest VM's sequential clock-set work, which is ~10 seconds no matter how many threads you throw at it. Even so, 10 hours fits in a night and the run is resumable, so a hiccup halfway through is not fatal.

## Telegram alerts with the bot from Part 7.5

[Part 7.5]({% post_url en/2026-04-13-ad-dfir-lab-part7-5-licenses %}) already set up a Telegram bot for license maintenance, and Phase 10 reuses it. A tiny `lib/notifier.py` reads `/root/lab/config/telegram.conf` and fires messages at these points:

- run start: "Phase 10 starting, N days total, resume point..."
- every 25 days done: progress and failure count
- error: "error on day X"
- abort: "phase 10 aborted, reason..."
- complete: "phase 10 complete, snapshot `noisy-ad-2years` taken"

All calls are best-effort and non-blocking: a failed Telegram send logs a warning but never raises, because the run must not depend on network connectivity to the outside world. It is a `curl` with a 10-second max timeout wrapped in a try/except.

## The validation that failed three hours in

Before committing to 10 hours of generation, I ran 5 validation days to prove the loop works. They came out clean: 5/5 days, 11 rounds, 53 participants, zero failures. [Part 7.5]({% post_url en/2026-04-13-ad-dfir-lab-part7-5-licenses %}) ends saying "the empirical test proved Windows eval is wall-clock based and backward travel never consumes eval time". I launched the full run.

Three hours in, I got a Telegram ping showing 361 failures and current_day = 102. Every round was failing with `wait_agent` timeouts on the same three VMs: DC01 (101), SRV02 (103), WS01 (106). When I SSH'd in and ran `qm status`, those three were `stopped`. The other four (DC02, DC03, SRV03, LNX01) were `running`. What the three dead ones had in common is that they receive traffic every single round, because they host the `system.replication` / `system.backup` personas and all the human workstations.

The three VMs had not been stopped by me, by a `qmstop`, or by a host OOM: `/var/log/pve/tasks` showed no external shutdowns and dmesg was clean. I rebooted them and pulled the System log:

```
TimeCreated  : 5/31/2024 2:18:36 PM          # fake-past timestamp
Id           : 1074
ProviderName : User32
Msg          : wlms.exe has initiated the shutdown of KINGSLANDING
                on behalf of NT AUTHORITY\SYSTEM for the following
                reason: Other (Planned)
                Comment: The license period for this installation
                of Windows has expired. The operating system is
                shutting down.
```

The message was the same on all three VMs. WS01 died at the fake date 2024-05-17, and DC01 and SRV02 at 2024-05-31, that is, between ~day 30 and ~day 50 of fake clock travel. The three untouched VMs were alive because they had not been sent enough clock manipulations to trigger the threshold.

## What Part 7.5 got wrong and what the real rule is

The Part 7.5 empirical test went like this:

```
12:19:00  baseline   → 128506 minutes remaining
12:19:07  qm stop    → vm off for exactly 10 real minutes
12:29:25  qm start   → 128496 minutes remaining   (delta -10 = real-time)
```

From that I concluded "Windows eval is wall-clock based, ergo backward travel is free". The conclusion is half true. I only tested the case where the clock moved forward, and I tested it on a stopped VM. I never tested setting the clock backward myself, past the install date, while the VM was running. That is what Phase 10 does thousands of times, and the behavior is different.

Inside Windows it goes like this. The **Windows Licensing Monitoring Service** (`wlms.exe`, shipped on all Server 2019/2016 and Win10 Enterprise eval installs) runs a periodic check. When it fires, it computes the eval grace period from the current system clock. Moving the clock forward and back rapidly doesn't crash it, because wlms recomputes on its next tick. But if `current_time < install_date` the computation comes out negative, the service reads that as "license expired" and calls `InitiateSystemShutdown`.

It doesn't do this instantly. Going by the failure dates (30 to 50 days of fake-past clock manipulation before the first shutdown), wlms seems to accumulate some internal confidence counter before acting. That is why the failure is silent, arrives late and depends on how much each VM gets touched.

With the mechanism understood, the fix is straightforward.

## The fix: disable wlms at the SCM level

`wlms` is a standard Windows service and is disabled like any other:

```powershell
Stop-Service -Name wlms -Force
Set-Service -Name wlms -StartupType Disabled
```

With the StartType at `Disabled`, the Windows Service Control Manager refuses to start it wherever the request comes from: scheduled tasks, service triggers, dependent services or a manual `net start`. The block is enforced by the SCM itself, so the service cannot start. And no `wlms.exe` process means no `InitiateSystemShutdown` call.

I added this to `lib/clock_control.py`'s `disarm_time_sync()` function, so it runs on every clock set, idempotently. And I took a fresh `pre-noise` snapshot on all six Windows VMs after disabling wlms, so any future `qm rollback pre-noise` keeps the fix.

```
$ qm guest exec 106 -- powershell -Command "(Get-Service wlms).Status"
Stopped

$ qm guest exec 106 -- powershell -Command "(Get-Service wlms).StartType"
Disabled
```

I also disabled `sppsvc` (Software Protection Service) to be safe, although on these eval installs it was already stopped by default.

## New validation and relaunch of the full run

With wlms disabled on all 6 Windows VMs and the `pre-noise` snapshot re-taken, I reset the checkpoint and re-ran the validation: 4 days clean, 0 failures, all VMs alive and wlms still `Stopped` after every round. Then I launched the full run again in tmux:

```bash
tmux new-session -d -s phase10 -c /root/lab/phase10 \
     "python3 phase10.py 2>&1 | tee -a state/phase10-fullrun.log"
```

Monitoring goes through the Telegram bot and an occasional `phase10.py --status`. The run doesn't depend on my SSH session, on Claude or on anything else: tmux owns the process and systemd keeps it running through logouts. With the checkpoint and the signal handler, the worst an interruption can do is leave the state ready to be recovered.

## What I verified on the first 5 days of the stub run

A step back in the chronology: this section is from the 5-day validation, before the full run and all the wlms material you just read.

Even before the wlms crash I had pulled artifact proof that the backward-clock mechanism was writing correctly to the Windows logs. This is what there was after just 5 days of stub activity (no real persona actions yet, just heartbeat files):

| Artifact layer | What I found |
|---|---|
| NTFS `$STANDARD_INFORMATION` | heartbeat.log CreationTime 4/15/2024 9:35, markers with per-round 2024 timestamps |
| Sysmon EVTX | 672 events in 5 days on WS01 (File Create, Process Create, Image Load, Registry, Pipe, DNS), all TimeCreated in 2024 |
| Security EVTX | 1088 events (4688, 4689, 4624, 4672...) in 2024 |
| System log | Clock-change events logged, Kernel-General time change entries |
| PowerShell Operational | 84 × 4104 Script Block Logging entries capturing every `Set-Date` we ran, backdated |
| Prefetch `.pf` | 6 prefetch files with LastWriteTime in the 2024-04 window, generated by Windows itself while the clock was set |
| Persona schedule realism | On SRV02, the round at 17:14 had tyron + system.backup but not catelyn or stannis (both end work at 17:00). The round at 16:59 had all four (all still within the 17:00 cutoff). Schedules are respected to the minute |

And the negative control: DC02, DC03, SRV03 and LNX01, which had no personas assigned in those 5 days, had zero events in the 2024 window. The orchestrator touches exactly what the plan says and nothing else.

## The first full run

With wlms disabled, the `pre-noise` snapshot re-taken and the 6 initial personas on 4 touched VMs, I launched the full run again in tmux. It completed cleanly in 7h 34m across 730 days:

```
progress:           730/730 days done, 0 in-progress, 0 pending
failures logged:    0
rounds:             1683 / 1683
participants:       8024 / 8024
```

These are the markers per VM after the first full run:

| VM | Markers | Personas |
|---|---:|---|
| 101 DC01 | 1,683 | system.replication |
| 103 SRV02 | 4,126 | system.backup + tyron + catelyn + stannis |
| 106 WS01 | 1,167 | jon.snow (workdays only) |
| 107 LNX01 | 1,048 | samwell.tarly + arya.stark |
| 102 DC02 | 0 | *(untouched)* |
| 104 DC03 | 0 | *(untouched)* |
| 105 SRV03 | 0 | *(untouched)* |

The "0" in the bottom three rows is a flaw in the dataset, and I found it while reviewing my own lab.

## The second problem: three silent DCs

Looking at the finished dataset, I noticed something a DFIR instructor would catch in five minutes:

> "Wait: DC02 is the domain controller of `north.sevenkingdoms.local`, the child domain. In real AD, child-domain DCs replicate with their parent every 15 minutes by default, and any user authenticating against that child domain generates Kerberos traffic on that DC. An entire child DC with zero events for two years is forensically impossible."

The same holds for DC03 (the `essos.local` second-forest DC) and for SRV03, the ADCS Certificate Authority: CA certs renew themselves on background jobs and at minimum you see a CRL publication daily. A trained investigator would flag a dataset where those three servers are completely dead as synthetic the moment they opened it.

The root cause was in my persona roster and not in a bug. I had built the initial validation set with one representative of each role category: a root DC, a file server, a workstation, a Linux host. As a mechanical validation that is solid, since it answers whether the orchestrator works end-to-end, but it leaves the GOAD forest topology half-populated. The other three VMs weren't touched because no persona had been defined to touch them.

Fixing it took three changes.

The first: the persona model had to support explicit multi-VM targeting. The old model had one `workstation` field per human persona plus a hardcoded fallback to SRV02. That's fine for a workstation-based user, but not for a persona who "authenticates against the north DC", who has no workstation, just a DC. I added a new list field, `touches_vms`:

```yaml
- id: brandon.stark
  role: Junior Developer (north)
  touches_vms: [102]             # authenticates against DC02
  schedule: {start: 9, end: 17}
  workdays: [mon, tue, wed, thu, fri]
```

And changed `day_planner.py` to iterate `persona.target_vm_set()` (a union of `workstation` + `linux_host` + `touches_vms`) instead of the old field-by-field logic.

The second: the persona roster had to grow to cover all three domains. The final set is 11 humans (up from 6) plus 5 system personas (up from 2), spread across the three domains:

| Domain | DC | New personas |
|--------|----|--------------|
| sevenkingdoms.local (root) | 101 | (existing 6) |
| north.sevenkingdoms.local (child) | 102 | brandon.stark, robb.stark |
| essos.local (second forest) | 104 | daenerys.targaryen, viserys.targaryen, khal.drogo |

Three new system personas come on top of that, so that no DC ever goes silent:

```yaml
- id: system.replication.north
  target_vm: 102
  always: true

- id: system.replication.essos
  target_vm: 104
  always: true

- id: system.adcs
  target_vm: 105                       # SRV03 CA, nightly CRL
  always: true
```

The third: the new personas needed narrative events too, because without them their rows would be flat noise with no story behind it. I added these:

| Persona | Narrative event |
|---|---|
| viserys.targaryen (essos board member) | Part-time Mon/Wed/Fri, `active_to: 2025-06-30`. The analyst should be able to pinpoint "when viserys retired" |
| khal.drogo (essos sales) | `active_from: 2024-06-01`. A mid-window hire like samwell's, but on the essos side |
| robb.stark and brandon.stark (north) | Regular sevenkingdoms-style schedules with vacations |

## The third problem: invisible night-shift personas

While I had the persona model open, I also fixed a limitation I had noted earlier. arya.stark was a night-shift junior dev (22:00–02:00) until her promotion on 2025-10-16, after which she moves to day shift 10:00–19:00. In the first full run, her time before the promotion had zero events in the dataset. The `workday_normal` profile's round hours were `[9, 13, 17]` and none of those fall in the 22–02 night-shift window, so the planner, doing the right thing, never selected her.

Forensically, arya showed up as "a user who appeared out of nowhere on 2025-10-16" and not as "a night-shift worker who got promoted", so her story didn't hold together.

The fix is to add a fourth round at 23:xx to every `workday_*` profile:

```yaml
workday_normal:
  rounds: 4                          # was 3
  round_hours: [9, 13, 17, 23]       # added night round
```

With that round, arya's pre-promotion rounds land inside her night shift. The other personas are unaffected because they're not active at 23:xx. The cost is one extra round per workday, ~432 extra rounds across the full run, a ~30% increase in workday runtime.

## The fourth problem: Linux stuck at fake time after restore

The first full run finished with all Windows VMs back at real time, because `w32tm /resync` worked. But LNX01 was showing `2026-04-13 07:46` when real UTC was `23:57`: it was stuck 16 hours behind. My first thought was that the restore had failed.

`timedatectl` inside the guest showed the root cause immediately:

```
Local time:            Mon 2026-04-13 07:46:13 UTC
Universal time:        Mon 2026-04-13 07:46:13 UTC
RTC time:              Mon 2026-04-13 23:57:31      ← hardware clock CORRECT
System clock synchronized: no
```

The RTC was fine. It had kept real time the whole run, because KVM passes the host's clock through the emulated hardware RTC whatever is done with `date -s`. The Linux kernel system clock, on the other hand, was still at the last fake date it had been set to, because `systemd-timesyncd` hadn't contacted its upstream NTP server yet (network came up slowly, maybe a firewall window, maybe the default pool was unreachable).

The fix is one line: force-sync the system clock from the RTC before touching the NTP daemon:

```bash
hwclock --hctosys 2>/dev/null || true
# ... then start systemd-timesyncd / chrony
```

I added it to `LNX_RESTORE_SH` in `clock_control.py`. It is idempotent, doesn't depend on the network and always gets it right, because the RTC always has the correct time.

## Regenerating the dataset: seven VMs and three domains

With all three fixes committed (touches_vms model, night round and hwclock restore), I deleted the old `noisy-ad-2years` snapshot, rolled all seven VMs back to `pre-noise`, reset the checkpoint, and launched the full run again.

This is the new plan:

```
days:              730
rounds:            2132          (was 1683, +27% from night round)
participants:      21521         (was 8024, +168% from 7 VMs + 5 extra personas)
VMs touched:       7 / 7
domains covered:   sevenkingdoms + north + essos
```

Total runtime was 8h 32m, against 7h 34m for the first run. The extra 58 minutes is what covering three more VMs costs, less than I expected, because parallelism scales well: within each round all touched VMs run in parallel worker threads, so adding VMs doesn't multiply wall time linearly.

## Forensic verification, VM by VM

When the second run finished I wrote a script, `phase10-verify.py`, that queries native forensic artefacts on each VM and checks them against expectations. These are not heartbeat self-checks. It looks at the actual Windows Event Log, NTFS metadata and a Prefetch file scan, which is what an investigator would do on day one.

These are the results per VM.

VM 101 DC01-kingslanding (sevenkingdoms root DC, `system.replication` + jon.snow admin access):
- 3,333 markers (2,132 system + 1,201 jon.snow)
- Sysmon: 216,188 events
- Event 4616 (System time changed): 4,280, the clock-travel signature
- First marker: 2024-04-13, last: 2026-04-12

VM 102 DC02-winterfell (north child DC, previously 0 markers):
- 4,243 markers (2,132 system + 929 brandon + 1,182 robb)
- Sysmon: 254,684 events
- 4616 signature: 4,277 (was 23 before, pure NTP baseline)

VM 103 SRV02-castelblack (heaviest, 4 humans + system.backup):
- 4,636 markers
- Sysmon: 268,903
- Narrative checks, all exact:
  - stannis.baratheon last event: 2025-09-15 (his exact leaving date)
  - catelyn.stark markers during maternity, 2025-04-20 to 2025-10-14: 0
  - catelyn last pre-maternity: 2025-04-17
  - catelyn first post-maternity: 2025-10-16

VM 104 DC03-meereen (essos forest DC, previously 0 markers):
- 4,573 markers (2,132 system + 1,313 daenerys + 174 viserys + 954 khal)
- Sysmon: 231,066
- Narrative checks, exact:
  - khal.drogo first event: 2024-06-03 (first Monday after his 2024-06-01 Saturday hire date)
  - viserys.targaryen last event: 2025-06-30 (his exact retirement date)

VM 105 SRV03-braavos (ADCS, previously 0 markers):
- 2,132 markers (equal to total rounds, exactly, because system.adcs fires every round)
- Sysmon: 139,098
- Security: 264,086
- 4616: 4,282

VM 106 WS01-highgarden (jon.snow's workstation):
- 1,201 markers, all jon.snow
- Day-of-week histogram: Mon 238, Tue 250, Wed 237, Thu 242, Fri 234, Sat 0, Sun 0 (workdays only, no exceptions)
- Sysmon: 88,957 | Security: 150,596
- Prefetch .pf files with LastWrite in the fake window: 120 (Win10 has Prefetch enabled, natural NTFS forensic artefact)

VM 107 LNX01 (samwell + arya):
- 1,403 markers (823 samwell + 580 arya)
- samwell first event: 2024-09-02 (first Monday after his 2024-09-01 Sunday hire date)
- arya pre-promotion markers: 330 (the night-round fix works)
- arya post-promotion markers: 250
- arya pre-promotion hours: `['00', '22', '23']` (night shift hours only)
- arya post-promotion hours: `['10', '11', '12', '13', '14', '16', '17', '18']` (day shift hours only)

And these are the ten narrative assertions, all of them met, that prove the story holds:

1. samwell.tarly hired 2024-09-01: first event 2024-09-02 (first Monday)
2. khal.drogo hired 2024-06-01: first event 2024-06-03 (first Monday)
3. viserys.targaryen retired 2025-06-30: last event 2025-06-30 exact
4. catelyn.stark maternity 2025-04-20: 0 events in the window, first post-event 2025-10-16
5. stannis.baratheon left 2025-09-15: last event 2025-09-15 exact
6. arya.stark promoted 2025-10-16: shift changes from 22-00 to 10-18 on that exact date
7. jon.snow workdays only: 0 events Sat/Sun in 730 days
8. All three DCs (101/102/104) have 4k+ of 4616 (clock-travel signature)
9. All three DCs have 2,132 system.replication markers, equal to total rounds
10. SRV03 ADCS has exactly 2,132 system.adcs markers (one per round, nightly CRL)

## What the dataset looks like now

After the regeneration, the complete forensic corpus sits on seven VMs and spans 2024-04-13 through 2026-04-12:

- ~1.3 million EVTX events backdated across Sysmon, Security, PowerShell and System logs on the six Windows VMs
- ~120 natural Prefetch `.pf` files on WS01 with LastWrite in the fake window
- 21,521 sentinel marker files with NTFS CreationTimeUtc in the fake window, per-persona parseable
- Every DC in the forest replicating every single day, with no suspicious silences
- Every narrative event (hire, fire, promotion, maternity, retirement) reflected in the event log with day-level accuracy

## The gap problem and the rolling catchup

A static 2-year snapshot ends on day X, and real time keeps moving. If you run an attack two weeks later, the forensic timeline shows two weeks of silence between the last narrative event and the first attack event. The longer you wait, the worse it looks: at six months, the gap dwarfs anything the attack itself produces.

The fix is a rolling catchup: whenever real time advances, the narrative is extended forward by those extra days so the dataset's "last day" is always "yesterday". Two design decisions mattered here.

The first is not to touch the pristine snapshot. `noisy-ad-2years` stays frozen forever as the reference baseline. A second snapshot, `noisy-ad-current`, sits on top of it and gets replaced by the catchup on each run. If `noisy-ad-current` ever gets corrupted, the next cron run recreates it from the pristine state. And if you ever want to put the whole lab back to the freshly made 2-year snapshot, you roll back to `noisy-ad-2years` and the cron rebuilds `noisy-ad-current` on its next tick.

```
clean-ad → pre-noise → noisy-ad-2years → noisy-ad-current
                       ↑ never touched   ↑ updated daily
```

The second is that phase10 refuses to run with a partial override. The first test run of the catchup script died with a date-parsing bug that left one of the override flags empty. Without a safety net, phase10 silently falls back to the default `start_date: 2024-04-13`: it rebuilds the full 2-year plan from scratch and iterates 8 hours of already-done rounds, writing fresh 4616 clock-change events along the way that pollute the dataset. That did happen for a few minutes, until I killed it, and recovering took a rollback and a snapshot rebuild. After that I made `phase10.py` explicitly refuse to run if `--extend-from` and `--extend-to` aren't provided together, or if `--state-dir` is missing when they are. A hard-fail like that costs little, and trusting the arguments to arrive intact had already proved expensive.

The catchup script is a ~100-line bash wrapper that does this:

1. Queries the newest marker on SRV02 to figure out the last narrated day
2. Computes "yesterday UTC" as the target
3. If there's a gap, calls `phase10.py` in ephemeral mode (`--state-dir /tmp/...`) with the exact date range
4. Replaces the `noisy-ad-current` snapshot with the new state
5. Logs everything to `/var/log/lab-catchup.log`

It is scheduled once a day at 02:00 UTC (04:00 CEST) via `/etc/cron.d/lab-catchup`. cron uses the server's local time, so in the file the line is `0 4`. At that hour the operator isn't working and UTC midnight has passed, so "yesterday" is a complete day. Most runs generate exactly 1 day of noise in about 90 seconds. If the cron has been down for a week, the next run generates the 7 days in a single invocation, idempotent and resumable, with the same machinery as the original full run.

On Telegram, the catchup stays quiet when all goes well and pings only when something fails. That keeps the notification inbox clean, and any message means "something needs attention now". To check day to day that the cron is alive:

```bash
tail -20 /var/log/lab-catchup.log
/root/lab/scripts/lab-catchup-status.sh    # gap summary, recent runs
```

It can also be run by hand, for when you're about to start an attack session and want a zero-day gap:

```bash
ssh root@hetzner
/root/lab/scripts/lab-catchup.sh    # idempotent, ~3s if nothing to catch up
```

Wait for it to finish (silently if it went well, with a Telegram error if it failed), then roll back the VMs to `noisy-ad-current` to discard any live-state drift before launching Kali at them. Attack events land one day after the last narrative entry, and the forensic timeline stays continuous, with no visible collection gap.

## What is left to do

The scaffolding is complete, the dataset is validated, and the `noisy-ad-2years` + `noisy-ad-current` snapshot pair is ready for use.

Keep in mind that this is still stub activity. Each (persona, round) tuple writes a single marker file and a heartbeat log line. That's enough to prove the scaffolding works end-to-end and to generate the background Sysmon/Security noise that Windows itself produces when a process runs under a persona's name. What isn't there yet is realistic application-level activity: jon.snow doesn't actually open Word documents, samwell.tarly doesn't actually push git commits, and there's no Chrome history being populated. Those hooks are left for later in the series. Part 8 is about the architecture.

With the infrastructure built, adding real persona activity comes down to rewriting `lib/activities.py`. The day loop, parallelism, checkpoint, clock travel, Spanish calendar, three-domain persona model, wlms workaround, hwclock restore, night-shift support, Telegram alerts, and per-VM forensic verification are all done and reusable.

## Postscript: 36 days in production cron

The text above describes the lab as it was the day the snapshot chain was first complete. Six weeks later, the catchup cron had failed silently every single night since installation. I'm writing down here what came out of that incident, so anyone copying the design can avoid the same traps.

Note: this postscript names pieces that were added to the lab after the text above was written and that this article does not explain. They are `phase10-lateral.py`, the "Step 4b lateral movement" of `lab-catchup.sh`, and `gen-linux-authlog.py`, which generates the synthetic SSH `auth.log` of the Linux host.

### 1. cron PATH does not include /usr/sbin

`qm` is at `/usr/sbin/qm` and cron starts jobs with `PATH=/usr/bin:/bin`, so every `qm guest exec` returned `command not found` (exit 127). The original marker-query function did not log raw command output. It only sent a generic Telegram ping, *"could not read last narrative day from VM 103"*, which sounds informative but says nothing about what failed.

That ping fired at the exact same minute every night. So when I finally sat down to investigate, I assumed a time-of-day issue inside `qm guest exec` itself and moved the cron from `0 3 * * *` to `0 4 * * *` as a "mitigation". It fixed nothing. The new schedule failed silently for six more days, until I added raw output logging and saw `qm: command not found`.

The fix goes in two places, as defense in depth:

```bash
# Top of lab-catchup.sh, after `set -u`
export PATH=/usr/sbin:/usr/bin:/sbin:/bin

# /etc/cron.d/lab-catchup
PATH=/usr/sbin:/usr/bin:/sbin:/bin
0 4 * * * root /root/lab/scripts/lab-catchup.sh
```

The marker-query function now logs raw `qm` output on every failed attempt, so a future failure can be diagnosed in under five seconds of `tail /var/log/lab-catchup.log`. That change is worth more than any retry logic.

### 2. phase10 leaves orphan markers for `end+1` day

After each successful catchup of range `[start..end]`, the system-role VMs (101, 102, 103, 104, 105) end up with one `day_<end+1>_round_3_system.X.marker` each. The activity belongs to day N (replication tick, nightly backup, ADCS CRL), but the marker is named with `N+1` because it represents the event that rolled over into the next day.

The problem is that the marker-query function sorts by CreationTimeUtc and returns the newest. With one `2026-05-20` marker present after a catchup that targeted `2026-05-19`, the next night's run computes `gap = 0` and exits without doing anything. The day 2026-05-20 never gets generated as a complete day: only its round 3 "system" tick exists, and rounds 1 and 2, the ones with users, are lost forever.

Until phase10 is patched to rename the markers, or `lab-catchup.sh` prunes them in a post-run step, the fix is manual: delete the five orphan markers on VMs 101-105, then re-take `noisy-ad-current`. That's part of the catchup operator playbook now.

### 3. `w32tm /resync` is a silent no-op with source `LOCL`

The clock-travel design forces all Windows VMs to use `LOCL` (Local CMOS Clock) as their NTP source, because you can't point them at an external time server when phase10 is going to drag them backward years at a time. Five of the six Windows VMs drift around 30 seconds per hour from real time. DC03 drifts at roughly 2 minutes per hour (likely a `kvm-clock` / `hpet` config difference, not yet investigated).

`w32tm /resync /rediscover` returns success but doesn't move the clock when the configured source is itself the drifted clock. After 4 minutes of drift, DC03 was still 4 minutes behind the host after the resync, with no error at all.

The fix is to use `Set-Date` directly when you need to force the wall clock.

```powershell
Set-Date -Date ([datetime]::SpecifyKind(
    [datetime]::ParseExact('2026-05-20 14:51:28','yyyy-MM-dd HH:mm:ss',$null),
    'Utc').ToLocalTime())
```

This now runs on all six Windows VMs as a post-catchup step. It matters because the snapshot freezes whatever drift exists at the moment of `qm snapshot`: every future rollback from `noisy-ad-current` starts the VMs at that drift, and if it's 4 minutes you are at the edge of Kerberos's 5-minute tolerance. As soon as the clock drifts a little more, the failures arrive.

### 4. `gen-linux-authlog.py` needed an incremental mode

The original `gen-linux-authlog.py` was one-shot only: it generated the full 2-year synthetic SSH `auth.log` in one go at lab build time and was never invoked again. The daily catchup didn't extend it, so the Linux narrative lagged the Windows one by all the real time that had passed since that initial generation.

I refactored it to support `--from DATE --to DATE`, which only appends to `/var/log/auth.log` (no truncation and no rotation handling, which is how real syslog behaves). It is wired into `lab-catchup.sh` as Step 4c, between Step 4b lateral movement and Step 5 snapshots.

There is one thing this does not fix. Ubuntu's default logrotate rotates `auth.log` weekly with `rotate 4`, and the 2025 and early-2026 synthetic entries that the original generation wrote have been rotated out as the lab kept running in real time. The 2024 entries survive in `auth.log.2` (the oldest archive) and the gap from the day the incident was discovered was backfilled, but the 2025 window in the Linux logs is gone forever. A new lab build doesn't have this problem. In this lab it's an acknowledged hole in the dataset.

### What applies outside this lab

- Always set PATH explicitly in scripts invoked from cron, without relying on the environment.
- When a pipeline fails, log the raw command output and not a synthesized error string. A grep that matches nothing followed by a "couldn't parse output" message hides what happened, and has you hunting the wrong root cause for a week.
- In a clock-travel lab you cannot use external NTP. `LOCL` is the only source, and `w32tm /resync` is a no-op when `LOCL` is the source. Use `Set-Date` directly when you need to move the wall clock.
- Anything that runs once at initial lab build needs an incremental "catchup mode" if it produces durable artifacts that should keep accumulating. It is the same logic that motivated `phase10-lateral.py --resume`.
- A 1-day off-by-one in marker generation ends up as a permanent gap of one day per day if the cron then no-ops. With marker-driven idempotency, a bug like this goes unnoticed until you read the markers by hand.

---

*Next: [Part 9: Collecting the Evidence: Forensic Imaging Pipeline]({% post_url en/2026-04-15-ad-dfir-lab-part9-forensic-imaging %})*

*Previous: [Part 7.5: Keeping the Kingdoms Alive: Eval Licenses and Lab Longevity]({% post_url en/2026-04-13-ad-dfir-lab-part7-5-licenses %})*
