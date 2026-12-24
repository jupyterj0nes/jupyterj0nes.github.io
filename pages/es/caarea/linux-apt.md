---
samples: ["linux:package:apt"]
layout: "caarea-source"
lang: "es"
ref: "ca-linux-apt"
permalink: "/es/artifacts/caarea/linux-apt/"
title: "APT history"
description: "El bloque puede conservar Commandline y Requested-By."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/apt/history.log"
artifacts: ["linux:package:apt"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://manpages.debian.org/bookworm/dpkg/dpkg.1.en.html"
reference: "Debian · dpkg"
image: "/assets/images/social/caarea.png"
---

El bloque puede conservar Commandline y Requested-By. Antes de atribuir una instalación manual revisa si la inició una actualización automática. Busca la versión resultante en dpkg.log.
