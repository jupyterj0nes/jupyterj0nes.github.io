---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4624"
permalink: "/es/artifacts/masstin/security-4624/"
title: "4624 · Inicio de sesión en el destino"
description: "FS01 abrió la sesión 0x731 para ana. El tipo 3 indica acceso de red. Por sí solo no identifica el servicio ni implica que alguien viera el escritorio. El tipo 10 corresponde a una sesión interactiva remota."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4624"]
action: "parse-windows"
search_ids: "LogonType TargetLogonId IpAddress WorkstationName TargetUserName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Acceso a un recurso compartido"}, {"slug": "security-4634", "name": "4634 · Fin de una sesión"}]
fields: "LogonType TargetLogonId IpAddress WorkstationName TargetUserName"
---

FS01 abrió la sesión `0x731` para ana. El tipo 3 indica acceso de red. Por sí solo no identifica el servicio ni implica que alguien viera el escritorio. El tipo 10 corresponde a una sesión interactiva remota.

## Qué contrastar

Busca 5140 o 5145 con el mismo identificador en FS01 para saber si hubo actividad sobre un recurso compartido. Acota la búsqueda al mismo arranque porque Windows puede reutilizar el número.
