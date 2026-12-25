---
layout: "masstin-source"
lang: "es"
ref: "ma-rdpcorets-131"
permalink: "/es/artifacts/masstin/rdpcorets-131/"
title: "RdpCoreTS 131 · Conexión TCP aceptada"
description: "El servidor aceptó el transporte TCP desde la dirección de ClientIP. El lector elimina el puerto efímero. Por eso desaparece 52118 al pasar a src_ip."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreTS%4Operational.evtx"
artifacts: ["131"]
action: "parse-windows"
search_ids: "ClientIP Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreTS/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpcorets-140", "name": "RdpCoreTS 140 · Error en la fase NLA"}, {"slug": "rdp-rcm-1149", "name": "1149 · Autenticación en RemoteConnectionManager"}]
fields: "ClientIP Computer"
---

El servidor aceptó el transporte TCP desde la dirección de `ClientIP`. El lector elimina el puerto efímero. Por eso desaparece 52118 al pasar a `src_ip`.

## Qué contrastar

Guarda el puerto del original si hay conexiones simultáneas desde la misma IP. Comprueba en 1149 y 21 si la secuencia avanzó hasta una cuenta y una sesión.
