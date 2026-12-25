---
layout: "masstin-source"
lang: "es"
ref: "ma-rdpcorecdv-140"
permalink: "/es/artifacts/masstin/rdpcorecdv-140/"
title: "RdpCoreCDV 140 · Dirección de un intento fallido"
description: "El par RdpCoreCDV y 140 selecciona el lector del error de autenticación. La dirección procede de IPString. Sin una dirección utilizable el lector descarta la fila."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV%4Operational.evtx"
artifacts: ["140"]
action: "parse-windows"
search_ids: "Channel IPString Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV/Operational EVTX RDP FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpcorecdv-131", "name": "RdpCoreCDV 131 · Origen del transporte RDP"}, {"slug": "security-4625", "name": "4625 · Motivo del inicio fallido"}]
fields: "Channel IPString Computer"
---

El par RdpCoreCDV y `140` selecciona el lector del error de autenticación. La dirección procede de `IPString`. Sin una dirección utilizable el lector descarta la fila.

## Qué contrastar

Comprueba si la IP corresponde al cliente o a una pasarela del entorno. Separa en el informe la dirección que vio el host de la que pueda constar en los registros de la pasarela.
