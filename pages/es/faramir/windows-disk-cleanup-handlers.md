---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-disk-cleanup-handlers"
permalink: "/es/artifacts/faramir/windows-disk-cleanup-handlers/"
title: "Controladores de limpieza de disco"
description: "Distingue el identificador de clase de las acciones previas o posteriores a la limpieza. Las tres referencias pueden aparecer bajo una sola categoría."
system: "Windows"
source_path: "Explorer\\VolumeCaches · CLSID / PreCleanupString / PostCleanupString"
technique: "disk_cleanup_handler"
action: "get-disk-cleanup-handlers"
artifacts: ["windows:persistence:disk_cleanup_handler"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L241"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Objetos de servicio del shell", "slug": "windows-shell-service-object-delay-load"}]
image: "/assets/images/social/faramir.png"
---

Distingue el identificador de clase de las acciones previas o posteriores a la limpieza. Las tres referencias pueden aparecer bajo una sola categoría.

## Qué contrastar

Cruza los registros de mantenimiento con los procesos observados y conserva la ruta de cada componente.
