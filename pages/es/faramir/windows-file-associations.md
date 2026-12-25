---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-file-associations"
permalink: "/es/artifacts/faramir/windows-file-associations/"
title: "Asociaciones de archivos"
description: "La extensión, el tipo registrado y el comando de apertura son datos diferentes. Conserva el tipo y el verbo junto a la línea recuperada."
system: "Windows"
source_path: "Software\\Classes · shell\\open\\command"
technique: "file_association_hijack"
action: "get-file-associations"
artifacts: ["windows:persistence:file_association_hijack"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L413"
external: "https://learn.microsoft.com/en-us/windows/win32/shell/app-registration"
reference: "Microsoft · Application registration"
related: [{"name": "Resolución de nombres en App Paths", "slug": "windows-app-paths"}, {"name": "Redirección de la carpeta Inicio", "slug": "windows-startup-folder-redirect"}, {"name": "Archivos de la carpeta Inicio", "slug": "windows-startup-programs"}]
image: "/assets/images/social/faramir.png"
---

La extensión, el tipo registrado y el comando de apertura son datos diferentes. Conserva el tipo y el verbo junto a la línea recuperada.

## Qué contrastar

Identifica la aplicación predeterminada de ese usuario y busca la ruta del documento en eventos de proceso.
