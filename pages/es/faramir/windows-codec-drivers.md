---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-codec-drivers"
permalink: "/es/artifacts/faramir/windows-codec-drivers/"
title: "Códecs y controladores multimedia"
description: "El nombre de valor identifica un tipo de controlador. La biblioteca puede proceder de un paquete multimedia que instaló varias entradas a la vez."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Drivers32"
technique: "codec_or_media_driver"
action: "get-codec-drivers"
artifacts: ["windows:persistence:codec_or_media_driver"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L130"
external: "https://learn.microsoft.com/en-us/windows/win32/multimedia/video-compression-manager"
reference: "Microsoft · Video codecs"
related: [{"name": "Controladores de fuentes", "slug": "windows-font-drivers"}]
image: "/assets/images/social/faramir.png"
---

El nombre de valor identifica un tipo de controlador. La biblioteca puede proceder de un paquete multimedia que instaló varias entradas a la vez.

## Qué contrastar

Compara arquitectura y versión del paquete. Busca cargas en la aplicación que abrió el archivo multimedia.
