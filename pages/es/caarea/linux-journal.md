---
samples: ["linux:journal:process"]
layout: "caarea-source"
lang: "es"
ref: "ca-linux-journal"
permalink: "/es/artifacts/caarea/linux-journal/"
title: "systemd journal"
description: "El primer mensaje conservado de un proceso puede llegar mucho después del arranque."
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

El primer mensaje conservado de un proceso puede llegar mucho después del arranque. Consulta _BOOT_ID, _PID y _EXE en la entrada original. Comprueba el inicio en auditd o en un listado de procesos.
