---
samples: ["registry:bam"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-bam"
permalink: "/es/artifacts/caarea/windows-bam/"
title: "BAM"
description: "Conserva el SID y la ruta de dispositivo antes de traducirlos."
system: "Windows"
guide: "windows-bam-dam"
guide_ref: "windows-bam-dam"
source_path: "SYSTEM · Services\\bam\\State\\UserSettings\\{SID}"
artifacts: ["registry:bam"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Conserva el SID y la ruta de dispositivo antes de traducirlos. Busca el volumen en la imagen original. El valor puede actualizarse con una ejecución posterior, así que una sola hora no permite contar lanzamientos.
