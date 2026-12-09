---
layout: post
title: "AD DFIR Lab, Part 7.5. Keeping the Kingdoms Alive: Eval Licenses and Lab Longevity"
date: 2026-04-13 14:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part7-5-licenses/
lang: en
ref: case-ad-dfir-lab-part7-5
tags: [dfir, lab, windows, licensing, proxmox, telegram]
description: "Windows evaluation editions tick on wall-clock, not runtime. An empirical test on a Win10 eval VM, rearm limits for Server 2019 and Win10, and a Telegram alert system for the lab."
comments: true
---

*This is an interlude in the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. It is a short operational post about keeping the lab running for years rather than months.*

## What happens when the Windows evaluation expires

While planning Phase 10 (generating two years of synthetic historical activity, which is what Part 8 covers), a practical question came up: what happens in 6 months, when the Windows evaluation periods expire. The whole forest is built on eval ISOs. Server 2019 is good for 180 days and Win10 Enterprise for 90. And I plan to keep this lab alive for years.

What you usually hear is "just shut the VMs down when you're not using them, eval time is only consumed while they're running." I couldn't find a definitive answer one way or the other, so I ran the experiment.

## The test: wall-clock against runtime

I ran the test on VM 106 (`highgarden`, Win10 Enterprise Eval). The query is this bit of PowerShell:

```powershell
$p = Get-WmiObject -Class SoftwareLicensingProduct |
     Where-Object { $_.PartialProductKey -and $_.LicenseStatus -ne 0 } |
     Select-Object -First 1
[math]::Floor($p.GracePeriodRemaining / 1440)  # days
$p.GracePeriodRemaining                         # minutes (the raw value)
```

And these were the steps:

```
12:19:00  Baseline:     128506 minutes remaining
12:19:07  qm stop 106
          (VM completely off — not suspended, not hibernated)
12:29:25  qm start 106  (exactly 10 minutes later)
          Wait for guest agent...
          Read minutes again: 128496
```

The delta is -10 minutes, an exact match with the wall-clock time elapsed. The VM being off didn't save a single minute.

What follows from that is that Windows stores an absolute expiration date (`install_date + eval_period`) and compares it against the current system time on every check. Whether the VM is running or stopped makes no difference. The only ways to buy more time are `slmgr /rearm` and moving the clock backwards, which is what Phase 10 is going to do anyway for unrelated reasons (generating two years of fake history).

With that result I had to redo the sums on how long the lab was going to last.

## Rearm limits and real lifetime

A rearm is the command `slmgr /rearm`: it runs inside Windows as administrator and resets the evaluation counter. Each edition allows a limited number of rearms. You don't have to type it on every VM, because the script in the next section runs it for you.

```
Server 2019/2016   →  180 d initial + 6 × 180 d  ≈  3.4 years
Win10 Enterprise   →   90 d initial + 2 ×  90 d  ≈  9 months
```

Windows 10 is the bottleneck. And those "9 months" are the generous figure, since they assume you stay on top of the rearms.

One nuance: Win10 eval degrades more gracefully than Server eval. Server 2019 enters "Notification Mode" when it expires and starts shutting itself down once an hour, which leaves it unusable. Win10 eval only turns the desktop black, puts a "not genuine" watermark on it and nags every hour. RDP, WinRM, Sysmon, services and domain membership all keep working. For a DFIR lab that gets attacked from Kali and analyzed from EVTX, a black wallpaper is not a problem.

So the strategy splits in two. The Server VMs get rearmed on schedule and are never allowed to expire. WS01 (Win10) gets rearmed while that is possible, and is replaced with a fresh VM when it isn't.

## The monitoring scripts

Two small Bash scripts live on the Proxmox host and talk to the guests via the QEMU guest agent. The guest agent is the right transport for this: it needs no network and no SSH, doesn't depend on the clock, and works whatever state the AD is in.

`scripts/lab-license-status.sh` is a read-only check, safe to run daily:

```
VMID  NAME                   STATE      DAYS REMAINING  EXPIRES ON   STATUS
------------------------------------------------------------------------------------
101   kingslanding           running    178 days        2026-10-08   OK
102   winterfell             running    178 days        2026-10-08   OK
103   meereen                running    178 days        2026-10-08   OK
104   castelblack            running    178 days        2026-10-08   OK
105   braavos                running    178 days        2026-10-08   OK
106   highgarden             running     89 days        2026-07-11   OK
```

`scripts/lab-license-rearm.sh` rearms one VM or all of them, or only checks:

```bash
./lab-license-rearm.sh check     # read-only, shows rearms left per VM
./lab-license-rearm.sh 101       # rearm DC01 (prompts, reboots)
./lab-license-rearm.sh all       # rearm every Windows VM
```

Rearm requires a reboot to take effect, so the script reboots the guest and waits for the agent to come back before reading the new state.

## Telegram alerts

The third piece is a tiered alert wrapper, `scripts/lab-license-alert.sh`, that runs from cron and sends a Telegram message when any VM crosses one of these thresholds:

```
30  15  10  5  4  3  2  1   days remaining
```

The script has two design details.

The first is a state file so that alerts don't repeat. Each VM has a line in `/root/lab/state/license-alert-state` with `(vmid, last_threshold, last_days, last_rearms)`. An alert only fires when the VM crosses a *lower* threshold than last time. If a VM is rearmed and the days go up, the state resets, so the next time it slides down to 30 days you get notified again.

The second is the rearms-exhausted alert. It doesn't depend on the days threshold: the first time a VM reaches `RemainingAppReArmCount == 0`, it fires a separate message. That's the signal to either schedule the VM for replacement or accept degraded eval mode.

This is the cron entry. The line has a user field (`root`), so it goes in `/etc/crontab` or in a file inside `/etc/cron.d/`, not in `crontab -e`:

```cron
0 9 * * * root /root/lab/scripts/lab-license-alert.sh >> /var/log/lab-license.log 2>&1
```

Config is kept in `/root/lab/config/telegram.conf` (gitignored):

```bash
TELEGRAM_BOT_TOKEN="123456789:ABCdefGhIjKlMnOpQrStUvWxYz"
TELEGRAM_CHAT_ID="123456789"
```

That leaves the bot, which is created through `@BotFather` on Telegram. The curl call is a simple POST with form fields:

```bash
curl -sS -X POST "https://api.telegram.org/bot${TOKEN}/sendMessage" \
    -d chat_id="${CHAT_ID}" \
    -d parse_mode="Markdown" \
    --data-urlencode text="$MESSAGE"
```

### Running this in your own lab

If you're following the series and want the same alerts, you need your own bot. A Telegram bot can only send to `chat_id`s that have personally messaged it, so my bot token is useless to anyone else (and sharing it would be a credential leak anyway). The setup takes five minutes:

1. Talk to [@BotFather](https://t.me/BotFather) on Telegram, send it `/newbot`, choose a display name and a `...bot` username, and copy the token it returns.
2. Open the chat with your brand-new bot and send any message (`/start`, `hi`, whatever). Telegram will not give you a `chat_id` for a user that never talked to the bot.
3. From Proxmox, query the updates endpoint once to read your own chat id:
   ```bash
   TOKEN="<your-bot-token>"
   curl -sS "https://api.telegram.org/bot${TOKEN}/getUpdates" | jq '.result[].message.chat.id'
   ```
4. Drop `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` into `/root/lab/config/telegram.conf`, `chmod 600` it, and install the cron line from the previous section.

If you want alerts to reach a whole team, create a Telegram group, add your bot to it, and use the group's (negative) chat id in the config. The same script sends to groups without any code change.

What you will not be able to do is subscribe to my lab's bot to receive alerts about my lab. That's intentional: a shared bot would require publishing the token, letting anyone rate-limit it or spam the channel, and mixing unrelated labs into one alert stream. One bot per lab is the simplest secure model.

## WS01 replacement, prepared in advance

When Win10 eventually runs out of rearms, I don't want to have to rebuild it by hand. `scripts/replace-ws01.sh` is a one-shot: you give it a fresh Win10 ISO filename and it does this, in order:

1. Destroys VM 106.
2. Recreates it with the same VMID/RAM/disk/VLAN.
3. Boots into an unattended install with the pre-built autounattend ISO.
4. Waits for the desktop.
5. Prompts once for the manual `virtio-win-guest-tools.exe` install through VNC (which still cannot be automated, see Part 2).
6. Sets hostname, static IP and DNS.

Two manual steps remain after that (`ansible-playbook 07.5-join-extras.yml --limit ws01` and the audit reapply). They use the same playbooks already documented in the earlier parts, which is why the script doesn't duplicate them.

That makes rebuilding WS01 a ~25-minute job rather than an afternoon of clicking through Windows setup. And with the alerts in place from day one, you hear about an expiry from a message and not by failing to log in.

Next comes Phase 10: historical noise generation, with the clock moved backwards.

---

*Next: [Part 8: A Day in the Realm: Generating Two Years of Historical Noise]({% post_url en/2026-04-13-ad-dfir-lab-part8-historical-noise %})*

*Previous: [Part 7: The Night King Rises: Kali as the Attack Platform]({% post_url en/2026-04-13-ad-dfir-lab-part7-kali %})*
