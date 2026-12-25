---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-netsh-helper-dlls"
permalink: "/es/artifacts/faramir/windows-netsh-helper-dlls/"
title: "Extensiones de Netsh"
description: "Una entrada nombra una biblioteca auxiliar. En un dominio con muchos equipos la misma DLL puede generar cientos de filas."
system: "Windows"
source_path: "HKLM\\Software\\Microsoft\\Netsh"
technique: "netsh_helper_dll"
action: "get-netsh-helper-dlls"
artifacts: ["windows:persistence:netsh_helper_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1939"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Biblioteca de marcado automático de Winsock", "slug": "windows-autodial-dll"}, {"name": "Catálogos de Winsock", "slug": "windows-winsock-providers"}]
image: "/assets/images/social/faramir.png"
---

Una entrada nombra una biblioteca auxiliar. En un dominio con muchos equipos la misma DLL puede generar cientos de filas.

## Qué contrastar

Compara la ruta y el editor entre equipos equivalentes. Busca por separado evidencia de uso de la utilidad.
