---
layout: "post"
title: "Choosing parent and child rules for Windows and Linux"
short: "Process relationships"
date: 2026-12-24 10:05:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 50
lang: "en"
ref: "caarea-process-rules"
tags: ["caarea", "dfir", "windows", "linux"]
description: "When to constrain a parent, restrict its children or flag a particular pair. Test the rule against startup records from the host."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "process-rules"
---
Before changing a rule for `lsass.exe`, I check whether collection began after boot. An empty parent field can be the first sign that the start of the tree is missing.

![The Linux profile in the development editor. Both sides of the relationship are editable.](/assets/images/caarea/hunting.jpg)

## Which side stays fixed?

Open **Hunting → Process rules** in the development build. The parent is on the left.

- **Allowed parents** fixes the child. On Windows I start with `wininit.exe` as the expected parent of `lsass.exe` and review any other identified parent.
- **Allowed children** fixes the parent. For a dedicated service I can list its usual helper programs. I check a full maintenance cycle before enabling this rule.
- **Forbidden pair** flags a specific direct relationship. A web worker starting a command interpreter deserves a look. Check whether a legitimate deployment hook explains the launch.

## Switching to Linux

In **Startup guide** choose **Linux · systemd**. Start with `systemd → systemd-journald`. An SSH login can involve several intermediate processes depending on the service version and configuration. Compare the guide with the host's [journal](/en/artifacts/linux-journald-syslog-execution/) and [audit logs](/en/artifacts/linux-auditd-execve/).

**Flag other parents** copies the expected parents into the editor. **Track this pair** follows the exact pair. Check both names before saving. Treat the guide as a starting point for local policy. A container running a different PID 1 needs its own reference.

## Test three rows

I check an expected pair, a pair that should trigger the rule and a row with an unresolved parent. The family check skips unnamed parents and identical names. When all I have is a PID, I check process lifetimes and reboots before assigning a name.

[Editor guide](https://github.com/jupyterj0nes/caarea/blob/main/docs/window.md#process-rules) · [Special systemd units](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html)

{% include caarea-route.html %}
