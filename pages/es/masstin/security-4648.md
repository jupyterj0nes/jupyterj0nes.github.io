---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4648"
permalink: "/es/artifacts/masstin/security-4648/"
title: "4648 · Uso de credenciales explícitas"
description: "En WS01, la sesión de luis presentó la cuenta ana para FS01. El identificador 0x415 pertenece a luis en WS01. La columna de destino sale de TargetServerName cuando apunta a otro equipo."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4648"]
action: "parse-windows"
search_ids: "TargetServerName SubjectLogonId SubjectUserName TargetUserName ProcessName Security EVTX  Security.evtx CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}, {"slug": "security-4625", "name": "4625 · Motivo del inicio fallido"}]
fields: "TargetServerName SubjectLogonId SubjectUserName TargetUserName ProcessName"
---

En WS01, la sesión de luis presentó la cuenta ana para FS01. El identificador `0x415` pertenece a luis en WS01. La columna de destino sale de `TargetServerName` cuando apunta a otro equipo.

## Qué contrastar

Busca primero el 4624 que abrió `0x415` en WS01. Después comprueba en FS01 si hubo 4624 o 4625 para ana desde ese origen. El número de sesión de WS01 no se traslada a FS01.
