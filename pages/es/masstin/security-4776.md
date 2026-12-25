---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4776"
permalink: "/es/artifacts/masstin/security-4776/"
title: "4776 · Validación de credenciales NTLM"
description: "El equipo que validó las credenciales figura en dst_computer. Para una cuenta de dominio puede ser DC01. Workstation identifica el nombre de origen que recibió el validador. El evento no contiene la IP de ese cliente."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4776"]
action: "parse-windows"
search_ids: "Workstation Status TargetUserName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}, {"slug": "system", "name": "SYSTEM · Nombre de equipo y concesión DHCP"}]
fields: "Workstation Status TargetUserName"
---

El equipo que validó las credenciales figura en `dst_computer`. Para una cuenta de dominio puede ser DC01. `Workstation` identifica el nombre de origen que recibió el validador. El evento no contiene la IP de ese cliente.

## Qué contrastar

Conserva el código Status y busca el inicio en el servidor que prestó el servicio. Resolver hoy el nombre WS01 puede devolverte una IP distinta de la que tenía durante el incidente.
