---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-sudo"
permalink: "/en/artifacts/caarea/linux-sudo/"
title: "sudo"
description: "Record the caller, requested user, terminal and directory."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "auth.log / secure / journal · sudo"
artifacts: ["linux:syslog:sudo", "linux:journal:sudo"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/syslog.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

Record the caller, requested user, terminal and directory. Check denials before attributing the command to a privileged process. Correlate with USER_CMD and EXECVE.
