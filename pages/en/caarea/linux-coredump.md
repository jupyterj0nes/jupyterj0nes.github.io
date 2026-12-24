---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-coredump"
permalink: "/en/artifacts/caarea/linux-coredump/"
title: "systemd-coredump"
description: "Separate the collector PID from the crashed program’s PID."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "journal · COREDUMP_EXE / COREDUMP_PID"
artifacts: ["linux:journal:coredump", "linux:syslog:coredump"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/journald.rs"
external: "https://man7.org/linux/man-pages/man8/systemd-coredump.8.html"
reference: "systemd-coredump.8"
image: "/assets/images/social/caarea.png"
---

Separate the collector PID from the crashed program’s PID. Record the signal, executable and crash time. A journal entry can outlive the dump itself.
