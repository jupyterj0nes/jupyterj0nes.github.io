---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-segfault"
permalink: "/en/artifacts/caarea/linux-segfault/"
title: "Kernel · segfault"
description: "The logged task name may be truncated."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "kern.log / messages / syslog"
artifacts: ["linux:crash:segfault"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/crash.rs"
external: "https://man7.org/linux/man-pages/man8/systemd-coredump.8.html"
reference: "systemd-coredump.8"
image: "/assets/images/social/caarea.png"
---

The logged task name may be truncated. Resolve the PID within the same boot and look for a core dump. Both records may describe a single crash.
