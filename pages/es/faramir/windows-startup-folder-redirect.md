---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-startup-folder-redirect"
permalink: "/es/artifacts/faramir/windows-startup-folder-redirect/"
title: "Redirección de la carpeta Inicio"
description: "La carpeta Inicio estándar está vacía. Antes de cerrar la revisión, comprueba el destino que tenía asignado ese perfil."
system: "Windows"
source_path: "Explorer\\User Shell Folders / Shell Folders · Startup"
technique: "startup_folder_redirect"
action: "get-startup-folder-redirect"
artifacts: ["windows:persistence:startup_folder_redirect"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L73"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Resolución de nombres en App Paths", "slug": "windows-app-paths"}, {"name": "Asociaciones de archivos", "slug": "windows-file-associations"}, {"name": "Archivos de la carpeta Inicio", "slug": "windows-startup-programs"}]
image: "/assets/images/social/faramir.png"
---

La carpeta Inicio estándar está vacía. Antes de cerrar la revisión, comprueba el destino que tenía asignado ese perfil.

## Qué contrastar

Resuelve las variables del usuario y verifica si el destino redirigido entró en la recogida. Documenta cualquier hueco.
