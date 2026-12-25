---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-winsock-providers"
permalink: "/es/artifacts/faramir/windows-winsock-providers/"
title: "Catálogos de Winsock"
description: "Distingue el catálogo de protocolos del de espacios de nombres. Dos registros que apuntan a la misma biblioteca pueden cumplir funciones diferentes."
system: "Windows"
source_path: "WinSock2\\Parameters · Protocol_Catalog9 / NameSpace_Catalog5"
technique: "winsock_provider_dll"
action: "get-winsock-providers"
artifacts: ["windows:persistence:winsock_provider_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L72"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Extensiones de Netsh", "slug": "windows-netsh-helper-dlls"}, {"name": "Biblioteca de marcado automático de Winsock", "slug": "windows-autodial-dll"}]
image: "/assets/images/social/faramir.png"
---

Distingue el catálogo de protocolos del de espacios de nombres. Dos registros que apuntan a la misma biblioteca pueden cumplir funciones diferentes.

## Qué contrastar

Compara con la configuración de red y la versión del cliente VPN del equipo antes de deduplicar.
