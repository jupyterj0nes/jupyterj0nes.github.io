---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-yum"
permalink: "/es/artifacts/caarea/linux-yum/"
title: "Yum"
description: "Comprueba el año inferido en las fechas antiguas sin año."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/yum.log"
artifacts: ["linux:package:rpm:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Comprueba el año inferido en las fechas antiguas sin año. Contrasta la versión con el inventario RPM de la adquisición y revisa los logs rotados antes de ordenar las actualizaciones.
