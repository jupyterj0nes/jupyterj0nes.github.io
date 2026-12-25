---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-run-once-ex"
permalink: "/es/artifacts/faramir/windows-run-once-ex/"
title: "Secciones de RunOnceEx"
description: "Una misma instalación puede dejar varias secciones con valores numerados. Guarda la sección junto con el nombre de cada valor para reconstruir el grupo."
system: "Windows"
source_path: "Software\\Microsoft\\Windows\\CurrentVersion\\RunOnceEx · Depend"
technique: "registry_runonceex_key"
action: "get-run-once-ex"
artifacts: ["windows:persistence:registry_runonceex_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1194"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Run del Registro", "slug": "windows-run"}, {"name": "RunOnce y los instaladores", "slug": "windows-run-once"}, {"name": "Valores directos de RunEx", "slug": "windows-run-ex"}, {"name": "Run de las directivas de Explorer", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

Una misma instalación puede dejar varias secciones con valores numerados. Guarda la sección junto con el nombre de cada valor para reconstruir el grupo.

## Qué contrastar

Si la referencia da una DLL, contrástala con los módulos cargados y con el paquete de instalación. Buscar solo procesos por nombre deja esa parte fuera.
