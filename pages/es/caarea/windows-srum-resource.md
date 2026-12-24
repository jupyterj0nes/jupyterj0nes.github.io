---
samples: ["srum:app_resource"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-srum-resource"
permalink: "/es/artifacts/caarea/windows-srum-resource/"
title: "SRUM · AppResourceUse"
description: "Resuelve los identificadores de aplicación y usuario en la tabla de correspondencias."
system: "Windows"
guide: "windows-srum"
guide_ref: "windows-srum"
source_path: "Windows\\System32\\sru\\SRUDB.dat"
artifacts: ["srum:app_resource"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/srum.rs"
external: "https://github.com/MarkBaggett/srum-dump"
reference: "srum-dump"
image: "/assets/images/social/caarea.png"
---

Resuelve los identificadores de aplicación y usuario en la tabla de correspondencias. El consumo de CPU y las operaciones de disco sitúan actividad dentro de un intervalo. Conserva el intervalo al redactar el informe.
