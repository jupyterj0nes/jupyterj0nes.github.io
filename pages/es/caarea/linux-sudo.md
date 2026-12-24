---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-sudo"
permalink: "/es/artifacts/caarea/linux-sudo/"
title: "sudo"
description: "Anota invocador, usuario solicitado, terminal y directorio."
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

Anota invocador, usuario solicitado, terminal y directorio. Revisa las denegaciones antes de asociar la orden a un proceso privilegiado. Contrasta el resultado con USER_CMD y EXECVE.
