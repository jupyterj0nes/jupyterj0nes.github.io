---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-gp-extension-dlls"
permalink: "/es/artifacts/faramir/windows-gp-extension-dlls/"
title: "Extensiones de directiva de grupo"
description: "El GUID distingue la extensión que procesa la directiva. Una misma extensión aparece en muchos equipos del dominio."
system: "Windows"
source_path: "Winlogon\\GPExtensions · DllName"
technique: "group_policy_extension_dll"
action: "get-gp-extension-dlls"
artifacts: ["windows:persistence:group_policy_extension_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1411"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Bibliotecas de idioma del índice", "slug": "windows-nldp-dll-override-path"}, {"name": "AppCertDlls", "slug": "windows-app-cert-dlls"}, {"name": "Bibliotecas AppInit", "slug": "windows-app-init-dlls"}]
image: "/assets/images/social/faramir.png"
---

El GUID distingue la extensión que procesa la directiva. Una misma extensión aparece en muchos equipos del dominio.

## Qué contrastar

Cruza el GUID con el registro operativo de GroupPolicy y verifica el editor del archivo indicado en DllName.
