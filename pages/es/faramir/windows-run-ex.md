---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-run-ex"
permalink: "/es/artifacts/faramir/windows-run-ex/"
title: "Valores directos de RunEx"
description: "Faramir lee los valores de texto de la propia clave. Una coincidencia con RunEx se puede perder si solo se busca el sufijo exacto Run."
system: "Windows"
source_path: "Software\\Microsoft\\Windows\\CurrentVersion\\RunEx"
technique: "registry_runex_key"
action: "get-run-ex"
artifacts: ["windows:persistence:registry_runex_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1189"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Run del Registro", "slug": "windows-run"}, {"name": "RunOnce y los instaladores", "slug": "windows-run-once"}, {"name": "Secciones de RunOnceEx", "slug": "windows-run-once-ex"}, {"name": "Run de las directivas de Explorer", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

Faramir lee los valores de texto de la propia clave. Una coincidencia con RunEx se puede perder si solo se busca el sufijo exacto Run.

## Qué contrastar

Conserva la vista del Registro y consulta el inventario de software antiguo del equipo antes de atribuir una ejecución.
