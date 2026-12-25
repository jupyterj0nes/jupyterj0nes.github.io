---
layout: "masstin-source"
lang: "es"
ref: "ma-rdpcorecdv-131"
permalink: "/es/artifacts/masstin/rdpcorecdv-131/"
title: "RdpCoreCDV 131 · Origen del transporte RDP"
description: "El canal RdpCoreCDV también utiliza 131. Masstin comparte el lector con RdpCoreTS y reduce la dirección y el puerto a un origen. El número de evento no identifica cuál de los dos canales se recogió."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV%4Operational.evtx"
artifacts: ["131"]
action: "parse-windows"
search_ids: "Channel ClientIP Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpcorecdv-140", "name": "RdpCoreCDV 140 · Dirección de un intento fallido"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · Conexión TCP aceptada"}]
fields: "Channel ClientIP Computer"
---

El canal RdpCoreCDV también utiliza `131`. Masstin comparte el lector con RdpCoreTS y reduce la dirección y el puerto a un origen. El número de evento no identifica cuál de los dos canales se recogió.

## Qué contrastar

Conserva `Channel` y `log_filename` al mezclar exportaciones de un escritorio virtual y de su infraestructura. Verifica qué equipo escribió el evento antes de asociarlo a una sesión.
