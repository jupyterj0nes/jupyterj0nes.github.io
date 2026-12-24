---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-audit-service"
permalink: "/es/artifacts/caarea/linux-audit-service/"
title: "auditd · SERVICE_START / STOP"
description: "Conserva el resultado y el nombre de la unidad."
system: "Linux"
guide: "linux-auditd-execve"
guide_ref: "linux-auditd-execve"
source_path: "audit.log · SERVICE_START / SERVICE_STOP"
artifacts: ["linux:audit:service_start", "linux:audit:service_stop"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/audit.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

Conserva el resultado y el nombre de la unidad. Reinicios rápidos pueden generar varias parejas de eventos. Sigue cada intento en el journal dentro del mismo arranque.
