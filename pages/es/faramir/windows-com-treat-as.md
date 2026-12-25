---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-com-treat-as"
permalink: "/es/artifacts/faramir/windows-com-treat-as/"
title: "Relaciones COM TreatAs"
description: "Aquí el dato suele ser otro CLSID. Anota el identificador de origen y el de destino antes de resolver el servidor COM."
system: "Windows"
source_path: "Software\\Classes\\CLSID · TreatAs"
technique: "com_treatas_redirect"
action: "get-com-treat-as"
artifacts: ["windows:persistence:com_treatas_redirect"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L276"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Ubicación de HTML Help Author", "slug": "windows-chm-helper-dll"}, {"name": "Clase COM de HTML Help", "slug": "windows-hh-ctrl-hijacking"}, {"name": "Registro COM por usuario", "slug": "windows-com-hijacking"}]
image: "/assets/images/social/faramir.png"
---

Aquí el dato suele ser otro CLSID. Anota el identificador de origen y el de destino antes de resolver el servidor COM.

## Qué contrastar

Si falta el registro de destino, identifica qué hives y vistas se adquirieron. El último salto puede quedar sin resolver.
