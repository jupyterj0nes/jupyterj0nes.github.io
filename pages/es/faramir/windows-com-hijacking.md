---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-com-hijacking"
permalink: "/es/artifacts/faramir/windows-com-hijacking/"
title: "Registro COM por usuario"
description: "Un mismo CLSID puede aparecer con rutas distintas en la máquina y en un perfil. Documenta ambas vistas y la arquitectura del cliente."
system: "Windows"
source_path: "UsrClass.dat · CLSID · InprocServer32 / LocalServer32"
technique: "com_object_hijacking"
action: "get-com-hijacking"
artifacts: ["windows:persistence:com_object_hijacking"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1838"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Ubicación de HTML Help Author", "slug": "windows-chm-helper-dll"}, {"name": "Clase COM de HTML Help", "slug": "windows-hh-ctrl-hijacking"}, {"name": "Relaciones COM TreatAs", "slug": "windows-com-treat-as"}, {"name": "Objetos de servicio del shell", "slug": "windows-shell-service-object-delay-load"}]
image: "/assets/images/social/faramir.png"
---

Un mismo CLSID puede aparecer con rutas distintas en la máquina y en un perfil. Documenta ambas vistas y la arquitectura del cliente.

## Qué contrastar

Para un servidor en proceso busca cargas de DLL. Para uno externo revisa creaciones de proceso.
