---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-audit-abend"
permalink: "/en/artifacts/caarea/linux-audit-abend/"
title: "auditd · ANOM_ABEND"
description: "An abnormal exit gives you a point from which to trace a process backward."
system: "Linux"
guide: "linux-auditd-execve"
guide_ref: "linux-auditd-execve"
source_path: "audit.log · ANOM_ABEND"
artifacts: ["linux:audit:abend"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/audit.rs"
external: "https://man7.org/linux/man-pages/man8/systemd-coredump.8.html"
reference: "systemd-coredump.8"
image: "/assets/images/social/caarea.png"
---

An abnormal exit gives you a point from which to trace a process backward. Search for a matching dump or kernel message using the signal and PID.
