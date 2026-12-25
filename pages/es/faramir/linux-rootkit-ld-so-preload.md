---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-rootkit-ld-so-preload"
permalink: "/es/artifacts/faramir/linux-rootkit-ld-so-preload/"
title: "Precarga global de bibliotecas"
description: "Conserva cada biblioteca y resuelve enlaces dentro de la imagen. Un agente corporativo puede explicar una precarga global."
system: "Linux"
source_path: "/etc/ld.so.preload"
technique: "linux:rootkit:ld_so_preload"
action: "get-linux-persistence"
artifacts: ["linux:rootkit:ld_so_preload"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ld_preload.rs#L55"
external: "https://man7.org/linux/man-pages/man8/ld.so.8.html"
reference: "ld.so(8)"
related: [{"name": "Directorios del enlazador dinámico", "slug": "linux-ld-library-path"}]
image: "/assets/images/social/faramir.png"
---

Conserva cada biblioteca y resuelve enlaces dentro de la imagen. Un agente corporativo puede explicar una precarga global.

## Qué contrastar

Comprueba el paquete propietario y busca la biblioteca en mapas de memoria conservados. La etiqueta del CSV no determina la intención.
