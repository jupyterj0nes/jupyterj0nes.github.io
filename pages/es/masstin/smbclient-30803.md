---
layout: "masstin-source"
lang: "es"
ref: "ma-smbclient-30803"
permalink: "/es/artifacts/masstin/smbclient-30803/"
title: "30803 · No se pudo establecer la conexión SMB"
description: "WS01 intentó establecer la conexión de red hacia FS01. CONNECT agrupa cambios de conectividad, incluidos los que fallan antes de intercambiar credenciales."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30803"]
action: "parse-windows"
search_ids: "ServerName RemoteAddress Address Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30804", "name": "30804 · Corte de una conexión de red SMB"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Proceso y conexión de red"}]
fields: "ServerName RemoteAddress Address"
---

WS01 intentó establecer la conexión de red hacia FS01. `CONNECT` agrupa cambios de conectividad, incluidos los que fallan antes de intercambiar credenciales.

## Qué contrastar

Comprueba el estado original y el nombre resuelto a esa hora. Sin `ServerName`, el lector prueba las direcciones binarias. Si ninguna se puede interpretar, no habrá destino que dibujar.
