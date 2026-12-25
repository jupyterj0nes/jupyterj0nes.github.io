---
layout: "masstin-source"
lang: "es"
ref: "ma-rdpcorets-140"
permalink: "/es/artifacts/masstin/rdpcorets-140/"
title: "RdpCoreTS 140 · Error en la fase NLA"
description: "Masstin toma la dirección de IPString. La descripción de NLA que aparece en detail la incorpora el lector. El evento no proporciona al lector el nombre de la cuenta."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreTS%4Operational.evtx"
artifacts: ["140"]
action: "parse-windows"
search_ids: "IPString Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreTS/Operational EVTX RDP FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4625", "name": "4625 · Motivo del inicio fallido"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · Conexión TCP aceptada"}]
fields: "IPString Computer"
---

Masstin toma la dirección de `IPString`. La descripción de NLA que aparece en `detail` la incorpora el lector. El evento no proporciona al lector el nombre de la cuenta.

## Qué contrastar

Compara hora y destino con los 4625. Si varios usuarios comparten una IP, mantén los intentos sin cuenta separados hasta tener un identificador común.
