---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-audit-execve"
permalink: "/en/artifacts/caarea/linux-audit-execve/"
title: "auditd · EXECVE"
description: "Group by host and audit event identifier."
system: "Linux"
guide: "linux-auditd-execve"
guide_ref: "linux-auditd-execve"
source_path: "/var/log/audit/audit.log · SYSCALL / EXECVE / CWD / PROCTITLE"
artifacts: ["linux:audit:execve"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/audit.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

Group by host and audit event identifier. Check success and exit in SYSCALL, separating auid from uid and euid. Use the working directory to interpret relative paths.
