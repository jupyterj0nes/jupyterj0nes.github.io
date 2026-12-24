---
samples: ["evtx:7031", "evtx:7036", "evtx:7040"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-service-state"
permalink: "/es/artifacts/caarea/windows-service-state/"
title: "Service Control Manager · 7036"
description: "Una entrada 7036 puede describir tanto el arranque como la parada."
system: "Windows"
guide: "windows-services-execution"
guide_ref: "windows-services-execution"
source_path: "System.evtx · Service Control Manager"
artifacts: ["evtx:7036", "evtx:7031", "evtx:7034", "evtx:7000", "evtx:7009", "evtx:7040"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Una entrada 7036 puede describir tanto el arranque como la parada. Lee el estado y comprueba si hubo errores o reintentos. Un servicio compartido puede arrancar dentro de un proceso ya existente.
