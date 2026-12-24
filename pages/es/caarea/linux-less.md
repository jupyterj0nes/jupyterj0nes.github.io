---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-less"
permalink: "/es/artifacts/caarea/linux-less/"
title: "less · .lesshst"
description: "Identifica la sección del historial antes de interpretar el texto."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.lesshst"
artifacts: ["linux:pager:less_history", "linux:pager:less_shell"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Identifica la sección del historial antes de interpretar el texto. Una cadena buscada en el paginador puede parecer una orden. Contrasta las invocaciones externas con los hijos de less.
