---
layout: "masstin-source"
lang: "es"
ref: "ma-rdpclient-1102"
permalink: "/es/artifacts/masstin/rdpclient-1102/"
title: "1102 · Dirección de la conexión RDP saliente"
description: "Este 1102 pertenece al cliente de Terminal Services. Señala el inicio de la conexión multitransporte. El mismo número en Security tiene un significado completamente distinto."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-RDPClient%4Operational.evtx"
artifacts: ["1102"]
action: "parse-windows"
search_ids: "Channel Value Computer Microsoft-Windows-TerminalServices-RDPClient/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpclient-1024", "name": "1024 · Destino solicitado por el cliente RDP"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · Conexión TCP aceptada"}]
fields: "Channel Value Computer"
---

Este `1102` pertenece al cliente de Terminal Services. Señala el inicio de la conexión multitransporte. El mismo número en Security tiene un significado completamente distinto.

## Qué contrastar

Compara la dirección de `Value` con el nombre del 1024 y comprueba la hora en el destino. Una exportación que omita el canal pierde la distinción entre ambos eventos `1102`.
