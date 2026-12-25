---
layout: "masstin-source"
lang: "es"
ref: "ma-smbclient-30804"
permalink: "/es/artifacts/masstin/smbclient-30804/"
title: "30804 · Corte de una conexión de red SMB"
description: "El cliente registró el corte de una conexión ya existente. Si lo ordenas solo por event_type, parecerá otra conexión a FS01 porque comparte CONNECT con 30803 y 30806."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30804"]
action: "parse-windows"
search_ids: "ServerName RemoteAddress Address Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30805", "name": "30805 · Pérdida de la sesión SMB"}, {"slug": "smbclient-30803", "name": "30803 · No se pudo establecer la conexión SMB"}]
fields: "ServerName RemoteAddress Address"
---

El cliente registró el corte de una conexión ya existente. Si lo ordenas solo por `event_type`, parecerá otra conexión a FS01 porque comparte `CONNECT` con 30803 y 30806.

## Qué contrastar

Busca 30805 antes de afirmar que se perdió la sesión. Compara los cortes registrados en otros servidores desde WS01 para distinguir un problema de red del cliente de uno de FS01.
