---
layout: "masstin-source"
lang: "es"
ref: "ma-winrm-6"
permalink: "/es/artifacts/masstin/winrm-6/"
title: "WinRM 6 · Sesión WSMan desde el cliente"
description: "El campo connection conserva la URI que usó WS01. Masstin extrae FS01 como destino y deja en detail el texto que contiene el puerto y la ruta. Omite las conexiones contra el propio equipo."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-WinRM%4Operational.evtx"
artifacts: ["6"]
action: "parse-windows"
search_ids: "connection Computer Microsoft-Windows-WinRM/Operational EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Proceso y conexión de red"}]
fields: "connection Computer"
---

El campo `connection` conserva la URI que usó WS01. Masstin extrae FS01 como destino y deja en `detail` el texto que contiene el puerto y la ruta. Omite las conexiones contra el propio equipo.

## Qué contrastar

Busca el inicio de red en FS01 y separa el establecimiento de la sesión de cualquier actividad posterior. Para identificar procesos necesitas registros del destino.
