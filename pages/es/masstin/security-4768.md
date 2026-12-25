---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4768"
permalink: "/es/artifacts/masstin/security-4768/"
title: "4768 · Petición de TGT a Kerberos"
description: "DC01 recibió una petición de ticket inicial. En el ejemplo Status vale 0x0 y masstin la clasifica como correcta. El destino de la fila es el controlador, aunque el usuario vaya a acceder después a otro servidor."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4768"]
action: "parse-windows"
search_ids: "Status TargetUserName IpAddress ServiceName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4769", "name": "4769 · Ticket de servicio de Kerberos"}, {"slug": "security-4771", "name": "4771 · Fallo de preautenticación Kerberos"}]
fields: "Status TargetUserName IpAddress ServiceName"
---

DC01 recibió una petición de ticket inicial. En el ejemplo Status vale `0x0` y masstin la clasifica como correcta. El destino de la fila es el controlador, aunque el usuario vaya a acceder después a otro servidor.

## Qué contrastar

Busca peticiones 4769 de la misma cuenta y dirección. Si solo tienes el `4768`, puedes situar el intercambio con el KDC. Sigue pendiente identificar qué servicio se utilizó.
