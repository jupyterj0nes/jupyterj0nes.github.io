---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-segfault"
permalink: "/es/artifacts/caarea/linux-segfault/"
title: "Kernel · segfault"
description: "El nombre entre corchetes puede estar truncado."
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

El nombre entre corchetes puede estar truncado. Busca el PID en el mismo arranque y comprueba si el sistema generó además un coredump. Ambos rastros pueden describir un solo fallo.
