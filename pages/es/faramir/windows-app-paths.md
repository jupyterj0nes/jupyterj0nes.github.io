---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-app-paths"
permalink: "/es/artifacts/faramir/windows-app-paths/"
title: "Resolución de nombres en App Paths"
description: "El nombre corto de la subclave puede coincidir con varias copias del mismo programa en disco. La ruta registrada permite distinguirlas."
system: "Windows"
source_path: "Software\\Microsoft\\Windows\\CurrentVersion\\App Paths"
technique: "app_paths"
action: "get-app-paths"
artifacts: ["windows:persistence:app_paths"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1364"
external: "https://learn.microsoft.com/en-us/windows/win32/shell/app-registration"
reference: "Microsoft · Application registration"
related: [{"name": "Asociaciones de archivos", "slug": "windows-file-associations"}, {"name": "Redirección de la carpeta Inicio", "slug": "windows-startup-folder-redirect"}, {"name": "Archivos de la carpeta Inicio", "slug": "windows-startup-programs"}]
image: "/assets/images/social/faramir.png"
---

El nombre corto de la subclave puede coincidir con varias copias del mismo programa en disco. La ruta registrada permite distinguirlas.

## Qué contrastar

Comprueba la ruta completa de la imagen en el evento de creación. El nombre corto por sí solo deja la atribución abierta.
