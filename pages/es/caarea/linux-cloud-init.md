---
samples: ["linux:cloud_init:command"]
layout: "caarea-source"
lang: "es"
ref: "ca-linux-cloud-init"
permalink: "/es/artifacts/caarea/linux-cloud-init/"
title: "cloud-init"
description: "Correlaciona la línea Running command con la fase de inicialización y la salida del módulo."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/cloud-init.log"
artifacts: ["linux:cloud_init:command"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/cloudinit.rs"
external: "https://cloudinit.readthedocs.io/en/latest/reference/modules.html"
reference: "cloud-init"
image: "/assets/images/social/caarea.png"
---

Correlaciona la línea Running command con la fase de inicialización y la salida del módulo. En servidores clonados verifica el identificador de instancia antes de mezclar ejecuciones de distintos arranques.
