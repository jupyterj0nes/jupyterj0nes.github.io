---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-audit-session"
permalink: "/es/artifacts/caarea/linux-audit-session/"
title: "auditd · Session"
description: "Compara el identificador de sesión y el usuario de auditoría con los procesos cercanos."
system: "Linux"
guide: "linux-auditd-execve"
guide_ref: "linux-auditd-execve"
source_path: "audit.log · session"
artifacts: ["linux:audit:session_start", "linux:audit:session_end"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/audit.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

Compara el identificador de sesión y el usuario de auditoría con los procesos cercanos. Una sesión larga puede abarcar varios cambios de identidad. Conserva el valor original de inicio de sesión.
