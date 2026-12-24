---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-pacct"
permalink: "/en/artifacts/caarea/linux-pacct/"
title: "Process accounting · pacct"
description: "Accounting writes a process on exit."
system: "Linux"
guide: "linux-process-accounting-pacct"
guide_ref: "linux-process-accounting-pacct"
source_path: "/var/account/pacct · /var/log/account/pacct"
artifacts: ["linux:process:pacct"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/pacct.rs"
external: "https://man7.org/linux/man-pages/man5/acct.5.html"
reference: "acct.5"
image: "/assets/images/social/caarea.png"
---

Accounting writes a process on exit. Its start time can be much earlier. Check the format before using PPID and allow for a truncated command name.
