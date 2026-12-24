---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-dnf"
permalink: "/es/artifacts/caarea/linux-dnf/"
title: "DNF"
description: "Distingue la instalación inicial de la sustitución de versión."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/dnf.rpm.log"
artifacts: ["linux:package:rpm:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Distingue la instalación inicial de la sustitución de versión. Comprueba si el mismo paquete aparece en otra arquitectura y conserva la acción junto al nombre completo.
