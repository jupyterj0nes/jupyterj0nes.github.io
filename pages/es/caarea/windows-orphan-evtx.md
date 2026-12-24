---
samples: ["evtx:orphan_record:carved"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-orphan-evtx"
permalink: "/es/artifacts/caarea/windows-orphan-evtx/"
title: "EVTX · BinXML"
description: "Conserva el offset junto a la imagen."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "EVTX · record / BinXML"
artifacts: ["evtx:orphan_record:carved"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/carve/mod.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Conserva el offset junto a la imagen. Si falta la plantilla del fragmento, evita inferir un proveedor a partir de un ID aislado. Busca otra copia del mismo evento en el canal o en una instantánea.
