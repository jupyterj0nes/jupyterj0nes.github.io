---
layout: "masstin-source"
lang: "es"
ref: "ma-ual"
permalink: "/es/artifacts/masstin/ual/"
title: "UAL · Primer y último acceso por rol"
description: "Un registro de User Access Logging puede generar dos filas. El lector conserva InsertDate y, si difiere, LastAccess. El contador de detail pertenece al registro completo y puede repetirse en ambos extremos."
system: "Windows"
source_path: "Windows\\System32\\LogFiles\\Sum\\*.mdb · CLIENTS"
artifacts: ["SMB", "RDP", "HTTP", "LDAP", "DHCP", "DNS", "PRINT", "CERT", "UAL"]
action: "parse-windows"
search_ids: "InsertDate LastAccess TotalAccesses RoleGuid Address Username"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Acceso a un recurso compartido"}, {"slug": "cortex-ual", "name": "Cortex Forensics · Accesos por rol de servidor"}]
fields: "InsertDate LastAccess TotalAccesses RoleGuid Address Username"
---

Un registro de User Access Logging puede generar dos filas. El lector conserva `InsertDate` y, si difiere, `LastAccess`. El contador de `detail` pertenece al registro completo y puede repetirse en ambos extremos.

## Qué contrastar

Si un rol de servidor de ficheros tiene ocho accesos, dos filas con 8x siguen representando ocho. El ID SMB se deduce del rol. Busca en Security la hora y el recurso de cada acceso que puedas documentar.

## Ejemplo con datos ficticios

En FS01, `InsertDate` marca las 08:10 UTC y `LastAccess` las 17:20 UTC. Sabemos que el registro abarca 9 h 10 min. Para saber si ana seguía conectada a mediodía hay que buscar actividad a esa hora. El intervalo por sí solo no mide la duración de una sesión.
