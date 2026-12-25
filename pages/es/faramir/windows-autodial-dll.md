---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-autodial-dll"
permalink: "/es/artifacts/faramir/windows-autodial-dll/"
title: "Biblioteca de marcado automático de Winsock"
description: "El lector descarta formas habituales del nombre de la biblioteca de Windows. Conserva la ruta exacta de cualquier excepción."
system: "Windows"
source_path: "SYSTEM · Services\\WinSock2\\Parameters · AutodialDLL"
technique: "winsock_autodial_dll"
action: "get-autodial-dll"
artifacts: ["windows:persistence:winsock_autodial_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L189"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Extensiones de Netsh", "slug": "windows-netsh-helper-dlls"}, {"name": "Catálogos de Winsock", "slug": "windows-winsock-providers"}]
image: "/assets/images/social/faramir.png"
---

El lector descarta formas habituales del nombre de la biblioteca de Windows. Conserva la ruta exacta de cualquier excepción.

## Qué contrastar

Compara el archivo con la misma versión del sistema y revisa sus módulos de acceso remoto instalados.
