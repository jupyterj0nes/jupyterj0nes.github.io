---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-zypper"
permalink: "/es/artifacts/caarea/linux-zypper/"
title: "Zypper"
description: "Busca la entrada de comando y verifica las líneas siguientes de la transacción."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/zypp/history"
artifacts: ["linux:package:zypper"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Busca la entrada de comando y verifica las líneas siguientes de la transacción. Antes de atribuir una instalación a una persona comprueba el usuario y el contexto desde el que se invocó.
