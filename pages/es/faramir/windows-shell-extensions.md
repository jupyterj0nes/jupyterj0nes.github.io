---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-shell-extensions"
permalink: "/es/artifacts/faramir/windows-shell-extensions/"
title: "Extensiones de Explorer y BHO"
description: "La categoría agrupa componentes con funciones distintas. La subclave de origen permite distinguir un objeto del navegador de una extensión del shell."
system: "Windows"
source_path: "Explorer · Browser Helper Objects / Shell Extensions"
technique: "shell_extension___bho"
action: "get-shell-extensions"
artifacts: ["windows:persistence:shell_extension___bho"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L577"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Objetos de servicio del shell", "slug": "windows-shell-service-object-delay-load"}, {"name": "Registro COM por usuario", "slug": "windows-com-hijacking"}]
image: "/assets/images/social/faramir.png"
---

La categoría agrupa componentes con funciones distintas. La subclave de origen permite distinguir un objeto del navegador de una extensión del shell.

## Qué contrastar

Resuelve la clase y comprueba qué aplicación podía cargarla en esa versión del sistema.
