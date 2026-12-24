---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-containerd"
permalink: "/es/artifacts/caarea/linux-containerd/"
title: "containerd · OCI"
description: "La fila se etiqueta como inicio pero usa el mtime de la configuración OCI."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "io.containerd.runtime.v2.task/{ns}/{id}/config.json"
artifacts: ["linux:container:started"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/containers.rs"
external: "https://github.com/opencontainers/runtime-spec/blob/main/config.md"
reference: "runtime-spec"
image: "/assets/images/social/caarea.png"
---

La fila se etiqueta como inicio pero usa el mtime de la configuración OCI. Revisa process.args y las anotaciones. Para precisar la hora de arranque busca eventos del runtime o del orquestador.
