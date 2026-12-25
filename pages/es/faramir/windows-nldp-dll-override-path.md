---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-nldp-dll-override-path"
permalink: "/es/artifacts/faramir/windows-nldp-dll-override-path/"
title: "Bibliotecas de idioma del índice"
description: "La entrada pertenece a un idioma concreto del índice. Una comparación entre servidores con paquetes de idioma distintos produce diferencias esperables."
system: "Windows"
source_path: "SYSTEM · Control\\ContentIndex\\Language · DLLPathOverride"
technique: "natural_language_development_platform_6_dll_override_path"
action: "get-nldp-dll-override-path"
artifacts: ["windows:persistence:natural_language_development_platform_6_dll_override_path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1250"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Extensiones de directiva de grupo", "slug": "windows-gp-extension-dlls"}, {"name": "AppCertDlls", "slug": "windows-app-cert-dlls"}, {"name": "Bibliotecas AppInit", "slug": "windows-app-init-dlls"}]
image: "/assets/images/social/faramir.png"
---

La entrada pertenece a un idioma concreto del índice. Una comparación entre servidores con paquetes de idioma distintos produce diferencias esperables.

## Qué contrastar

Recupera la versión y la firma de la biblioteca y compara equipos con el mismo idioma y servicio de búsqueda.
