---
samples: ["linux:package:dpkg"]
layout: "caarea-source"
lang: "es"
ref: "ca-linux-dpkg"
permalink: "/es/artifacts/caarea/linux-dpkg/"
title: "dpkg.log"
description: "El lector selecciona las líneas status installed."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/dpkg.log"
artifacts: ["linux:package:dpkg"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://manpages.debian.org/bookworm/dpkg/dpkg.1.en.html"
reference: "Debian · dpkg"
image: "/assets/images/social/caarea.png"
---

El lector selecciona las líneas status installed. Una misma operación de APT puede producir decenas de filas de dependencias. Compara versión y hora con el bloque de la transacción.
