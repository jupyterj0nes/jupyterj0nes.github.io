---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-startup-programs"
permalink: "/es/artifacts/faramir/windows-startup-programs/"
title: "Archivos de la carpeta Inicio"
description: "Un acceso directo y su destino son dos archivos distintos. Faramir identifica el elemento de Inicio. Conserva su ruta y examina el destino y los argumentos del LNK por separado."
system: "Windows"
source_path: "Start Menu\\Programs\\Startup · %APPDATA% / %ProgramData%"
technique: "startup_folder"
action: "get-startup-programs"
artifacts: ["windows:persistence:startup_folder"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1434"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Resolución de nombres en App Paths", "slug": "windows-app-paths"}, {"name": "Asociaciones de archivos", "slug": "windows-file-associations"}, {"name": "Redirección de la carpeta Inicio", "slug": "windows-startup-folder-redirect"}]
image: "/assets/images/social/faramir.png"
---

Un acceso directo y su destino son dos archivos distintos. Faramir identifica el elemento de Inicio. Conserva su ruta y examina el destino y los argumentos del LNK por separado.

## Qué contrastar

Distingue Inicio común del perfil individual. La unidad que asignó el analista al montar la imagen puede diferir de la unidad original.
