---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-ld-library-path"
permalink: "/es/artifacts/faramir/linux-ld-library-path/"
title: "Directorios del enlazador dinámico"
description: "El hallazgo identifica un directorio de búsqueda. Un paquete de terceros puede aportar una ruta adicional y decenas de bibliotecas."
system: "Linux"
source_path: "/etc/ld.so.conf · /etc/ld.so.conf.d/"
technique: "linux:ld:library_path"
action: "get-linux-persistence"
artifacts: ["linux:ld:library_path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L314"
external: "https://man7.org/linux/man-pages/man8/ld.so.8.html"
reference: "ld.so(8)"
related: [{"name": "Precarga global de bibliotecas", "slug": "linux-rootkit-ld-so-preload"}]
image: "/assets/images/social/faramir.png"
---

El hallazgo identifica un directorio de búsqueda. Un paquete de terceros puede aportar una ruta adicional y decenas de bibliotecas.

## Qué contrastar

Identifica el fichero que introdujo la ruta y compara la caché del enlazador con los módulos observados en el proceso.
