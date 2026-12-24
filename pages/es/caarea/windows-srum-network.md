---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-srum-network"
permalink: "/es/artifacts/caarea/windows-srum-network/"
title: "SRUM · NetworkDataUsage"
description: "Comprueba la dirección del tráfico y la interfaz."
system: "Windows"
guide: "windows-srum"
guide_ref: "windows-srum"
source_path: "SRUDB.dat · Network Data Usage"
artifacts: ["srum:network_usage"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/srum.rs"
external: "https://github.com/MarkBaggett/srum-dump"
reference: "srum-dump"
image: "/assets/images/social/caarea.png"
---

Comprueba la dirección del tráfico y la interfaz. Un contador alto de bytes enviados permite priorizar un proceso. Para atribuirle un destino busca telemetría de red de esa misma franja.
