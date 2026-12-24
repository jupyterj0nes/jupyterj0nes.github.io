---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-pacman"
permalink: "/es/artifacts/caarea/linux-pacman/"
title: "pacman"
description: "Conserva la orden y las filas de paquetes asociados."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/pacman.log"
artifacts: ["linux:package:pacman*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Conserva la orden y las filas de paquetes asociados. Una actualización de sistema puede generar muchos cambios con una sola invocación. Revisa también las eliminaciones.
