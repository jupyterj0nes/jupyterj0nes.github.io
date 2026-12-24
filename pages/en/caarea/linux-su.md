---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-su"
permalink: "/en/artifacts/caarea/linux-su/"
title: "su"
description: "Match session open and close on the same terminal."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "auth.log / secure / journal · su"
artifacts: ["linux:syslog:su", "linux:journal:su"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/syslog.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

Match session open and close on the same terminal. Switching identity alone cannot identify subsequent commands. Keep PID and audit session to separate them.
