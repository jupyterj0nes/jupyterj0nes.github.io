---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-su"
permalink: "/es/artifacts/caarea/linux-su/"
title: "su"
description: "Sitúa apertura y cierre de sesión en el mismo terminal."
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

Sitúa apertura y cierre de sesión en el mismo terminal. Un cambio de identidad no identifica todas las órdenes que se lanzaron después. Para separarlas conserva PID y sesión de auditoría.
