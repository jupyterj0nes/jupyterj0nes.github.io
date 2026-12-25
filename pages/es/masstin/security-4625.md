---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4625"
permalink: "/es/artifacts/masstin/security-4625/"
title: "4625 · Motivo del inicio fallido"
description: "En la muestra, Status da un error de inicio de sesión y SubStatus concreta el motivo. El lector traduce 0xc000006a en detail. Si falta ese segundo código, conserva la causa como indeterminada."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4625"]
action: "parse-windows"
search_ids: "Status SubStatus LogonType TargetUserName IpAddress Security EVTX  Security.evtx FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}, {"slug": "security-4776", "name": "4776 · Validación de credenciales NTLM"}]
fields: "Status SubStatus LogonType TargetUserName IpAddress"
---

En la muestra, Status da un error de inicio de sesión y `SubStatus` concreta el motivo. El lector traduce `0xc000006a` en `detail`. Si falta ese segundo código, conserva la causa como indeterminada.

## Qué contrastar

Agrupa por cuenta, origen, destino y tipo de inicio. Comprueba si hay un 4624 posterior con esos mismos datos. La proximidad temporal por sí sola puede mezclar dos clientes detrás de una misma IP.
