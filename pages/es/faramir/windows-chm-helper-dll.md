---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-chm-helper-dll"
permalink: "/es/artifacts/faramir/windows-chm-helper-dll/"
title: "Ubicación de HTML Help Author"
description: "Location identifica un directorio asociado al perfil. Resuelve la ruta antes de decidir qué componentes de ayuda había allí."
system: "Windows"
source_path: "HKCU · Software\\Microsoft\\HtmlHelp Author · Location"
technique: "chmhelperdll"
action: "get-chm-helper-dll"
artifacts: ["windows:persistence:chmhelperdll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1429"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Clase COM de HTML Help", "slug": "windows-hh-ctrl-hijacking"}, {"name": "Registro COM por usuario", "slug": "windows-com-hijacking"}, {"name": "Relaciones COM TreatAs", "slug": "windows-com-treat-as"}]
image: "/assets/images/social/faramir.png"
---

Location identifica un directorio asociado al perfil. Resuelve la ruta antes de decidir qué componentes de ayuda había allí.

## Qué contrastar

Compara el contenido de ese directorio entre copias del volumen y revisa el software de documentación del usuario.
