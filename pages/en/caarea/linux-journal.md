---
samples: ["linux:journal:process"]
layout: "caarea-source"
lang: "en"
ref: "ca-linux-journal"
permalink: "/en/artifacts/caarea/linux-journal/"
title: "systemd journal"
description: "The first surviving message may arrive long after startup."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "/var/log/journal/*/*.journal"
artifacts: ["linux:journal:process"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/journald.rs"
external: "https://man7.org/linux/man-pages/man7/systemd.journal-fields.7.html"
reference: "systemd.journal-fields.7"
image: "/assets/images/social/caarea.png"
---

The first surviving message may arrive long after startup. Check _BOOT_ID, _PID and _EXE in the original entry. Verify the start with auditd or a process listing.
