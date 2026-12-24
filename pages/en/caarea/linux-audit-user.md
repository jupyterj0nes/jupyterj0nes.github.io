---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-audit-user"
permalink: "/en/artifacts/caarea/linux-audit-user/"
title: "auditd · USER_CMD"
description: "A sudo request can retain arguments even if the subsequent launch is missing."
system: "Linux"
guide: "linux-auditd-execve"
guide_ref: "linux-auditd-execve"
source_path: "audit.log · USER_CMD"
artifacts: ["linux:audit:user_cmd"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/audit.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

A sudo request can retain arguments even if the subsequent launch is missing. Check authorization and a compatible EXECVE before reporting a privilege change.
