---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-hh-ctrl-hijacking"
permalink: "/es/artifacts/faramir/windows-hh-ctrl-hijacking/"
title: "Clase COM de HTML Help"
description: "El identificador de clase permite comparar la vista del usuario con la de la máquina. Conserva de qué hive salió cada ruta."
system: "Windows"
source_path: "Classes\\CLSID · {52A2AAAE-085D-4187-97EA-8C30DB990436} · InprocServer32"
technique: "hijacking_of_hhctrl_ocx"
action: "get-hh-ctrl-hijacking"
artifacts: ["windows:persistence:hijacking_of_hhctrl_ocx"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1634"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Ubicación de HTML Help Author", "slug": "windows-chm-helper-dll"}, {"name": "Registro COM por usuario", "slug": "windows-com-hijacking"}, {"name": "Relaciones COM TreatAs", "slug": "windows-com-treat-as"}]
image: "/assets/images/social/faramir.png"
---

El identificador de clase permite comparar la vista del usuario con la de la máquina. Conserva de qué hive salió cada ruta.

## Qué contrastar

Comprueba la arquitectura y la firma del componente de ayuda. Una carga de módulo relaciona el archivo con una aplicación concreta.
