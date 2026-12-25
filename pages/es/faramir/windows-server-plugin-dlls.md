---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-server-plugin-dlls"
permalink: "/es/artifacts/faramir/windows-server-plugin-dlls/"
title: "Complementos de servicios de servidor"
description: "Primero identifica el servicio que contiene la referencia. Una biblioteca del servicio DNS y una extensión de directorio requieren comparaciones distintas."
system: "Windows"
source_path: "SYSTEM · Services\\DNS / NTDS · ServerLevelPluginDll / LsaExtensionConfig"
technique: "server_plugin_dll"
action: "get-server-plugin-dlls"
artifacts: ["windows:persistence:server_plugin_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L165"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Paquetes de LSA", "slug": "windows-lsa-packages"}]
image: "/assets/images/social/faramir.png"
---

Primero identifica el servicio que contiene la referencia. Una biblioteca del servicio DNS y una extensión de directorio requieren comparaciones distintas.

## Qué contrastar

Usa como referencia servidores con el mismo rol. Verifica versión, firma y registros de inicio del servicio concreto.
