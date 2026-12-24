---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-rpm"
permalink: "/es/artifacts/caarea/linux-rpm/"
title: "UAC · RPM"
description: "La consulta a la base RPM conserva paquetes presentes durante la recogida."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "UAC · rpm"
artifacts: ["linux:package:rpm"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/tclahr/uac"
reference: "uac"
image: "/assets/images/social/caarea.png"
---

La consulta a la base RPM conserva paquetes presentes durante la recogida. Compara su fecha de instalación con el historial del gestor antes de reconstruir una transacción completa.
