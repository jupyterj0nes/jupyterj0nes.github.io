---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-node"
permalink: "/es/artifacts/caarea/linux-node/"
title: "Node.js REPL"
description: "Separa entradas interactivas de la actividad de un servicio Node."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.node_repl_history"
artifacts: ["linux:repl:node_history"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Separa entradas interactivas de la actividad de un servicio Node. Busca el proceso asociado al terminal y comprueba su usuario antes de asociar el texto al servicio.
