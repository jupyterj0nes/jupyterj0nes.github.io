---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-audit-denied"
permalink: "/es/artifacts/caarea/linux-audit-denied/"
title: "auditd · AVC"
description: "Lee contexto de origen, destino y permiso."
system: "Linux"
guide: "linux-auditd-execve"
guide_ref: "linux-auditd-execve"
source_path: "audit.log · AVC"
artifacts: ["linux:audit:avc_denied"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/audit.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

Lee contexto de origen, destino y permiso. Comprueba si la política estaba en modo permisivo antes de deducir que la operación quedó bloqueada.
