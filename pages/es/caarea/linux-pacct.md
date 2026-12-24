---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-pacct"
permalink: "/es/artifacts/caarea/linux-pacct/"
title: "Process accounting · pacct"
description: "La contabilidad incorpora el proceso cuando termina."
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

La contabilidad incorpora el proceso cuando termina. El inicio puede ser mucho más antiguo. Comprueba el formato antes de usar PPID y recuerda que el nombre corto puede truncarse.
