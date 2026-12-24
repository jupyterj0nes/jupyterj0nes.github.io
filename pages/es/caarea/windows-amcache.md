---
samples: ["registry:amcache:file"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-amcache"
permalink: "/es/artifacts/caarea/windows-amcache/"
title: "Amcache.hve"
description: "Empieza por la ruta y el identificador de fichero."
system: "Windows"
guide: "windows-amcache"
guide_ref: "windows-amcache"
source_path: "Windows\\AppCompat\\Programs\\Amcache.hve"
artifacts: ["registry:amcache:file"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/AmcacheParser"
reference: "AmcacheParser"
image: "/assets/images/social/caarea.png"
---

Empieza por la ruta y el identificador de fichero. En un binario grande comprueba cuánto contenido entró en el hash antes de compararlo con la imagen recuperada. Separa las entradas de fichero de los programas inventariados.
