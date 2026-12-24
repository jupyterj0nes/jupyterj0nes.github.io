---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-pkexec"
permalink: "/en/artifacts/caarea/linux-pkexec/"
title: "pkexec"
description: "Check the original authorization result and requested identity."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "systemd journal · pkexec"
artifacts: ["linux:journal:pkexec"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/journald.rs"
external: "https://man7.org/linux/man-pages/man7/systemd.journal-fields.7.html"
reference: "systemd.journal-fields.7"
image: "/assets/images/social/caarea.png"
---

Check the original authorization result and requested identity. Locate the resulting process in the same session before reporting permission granted.
