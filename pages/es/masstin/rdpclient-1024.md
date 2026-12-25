---
layout: "masstin-source"
lang: "es"
ref: "ma-rdpclient-1024"
permalink: "/es/artifacts/masstin/rdpclient-1024/"
title: "1024 · Destino solicitado por el cliente RDP"
description: "El cliente WS01 escribió el nombre que recibió al iniciar la conexión. El lector separa el puerto de Value, por lo que FS01:3389 aparece como FS01 en el CSV."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-RDPClient%4Operational.evtx"
artifacts: ["1024"]
action: "parse-windows"
search_ids: "Value Computer Security.UserID Microsoft-Windows-TerminalServices-RDPClient/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpclient-1102", "name": "1102 · Dirección de la conexión RDP saliente"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · Conexión TCP aceptada"}]
fields: "Value Computer Security.UserID"
---

El cliente WS01 escribió el nombre que recibió al iniciar la conexión. El lector separa el puerto de `Value`, por lo que FS01:3389 aparece como FS01 en el CSV.

## Qué contrastar

Busca el 1102 del cliente para contrastar la IP. Si se usó un alias o un intermediario, conserva el nombre solicitado junto a la dirección observada.
