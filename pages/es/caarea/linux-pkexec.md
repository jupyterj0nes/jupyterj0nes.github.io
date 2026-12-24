---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-pkexec"
permalink: "/es/artifacts/caarea/linux-pkexec/"
title: "pkexec"
description: "Revisa el resultado de autorización y la identidad solicitada en el mensaje original."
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

Revisa el resultado de autorización y la identidad solicitada en el mensaje original. Localiza el proceso resultante en la misma sesión antes de dar por concedido el permiso.
