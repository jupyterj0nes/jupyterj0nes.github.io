---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-terminal-server-programs"
permalink: "/es/artifacts/faramir/windows-terminal-server-programs/"
title: "Programas de inicio de Terminal Services"
description: "La configuración pertenece al subsistema de sesiones remotas. Un cambio en esta rama requiere distinguir sesiones de consola y sesiones RDP."
system: "Windows"
source_path: "Terminal Server\\Wds\\rdpwd · StartupPrograms"
technique: "terminal_server_startup_program"
action: "get-terminal-server-programs"
artifacts: ["windows:persistence:terminal_server_startup_program"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L215"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}]
image: "/assets/images/social/faramir.png"
---

La configuración pertenece al subsistema de sesiones remotas. Un cambio en esta rama requiere distinguir sesiones de consola y sesiones RDP.

## Qué contrastar

Busca el identificador de sesión en los registros de TerminalServices y compáralo con los procesos observados.
