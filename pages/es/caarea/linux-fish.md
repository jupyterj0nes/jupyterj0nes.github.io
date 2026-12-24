---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-fish"
permalink: "/es/artifacts/caarea/linux-fish/"
title: "Fish history"
description: "Relaciona el campo cmd con el when de su propia entrada."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.local/share/fish/fish_history"
artifacts: ["linux:shell:fish_history"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Relaciona el campo cmd con el when de su propia entrada. Si falta el tiempo evita tomar el de la orden siguiente. Antes de compartir una captura revisa los argumentos del historial.
