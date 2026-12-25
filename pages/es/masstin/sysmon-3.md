---
layout: "masstin-source"
lang: "es"
ref: "ma-sysmon-3"
permalink: "/es/artifacts/masstin/sysmon-3/"
title: "Sysmon 3 · Proceso y conexión de red"
description: "La muestra vincula explorer.exe en WS01 con el puerto 445 de FS01. El lector usa Initiated y los puertos para orientar la conexión. Selecciona solo los puertos de servicio definidos en el código."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-Sysmon%4Operational.evtx"
artifacts: ["3"]
action: "parse-windows"
search_ids: "Initiated Image SourceIp SourcePort DestinationIp DestinationPort Protocol Microsoft-Windows-Sysmon/Operational EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Acceso a un recurso compartido"}, {"slug": "smbclient-30803", "name": "30803 · No se pudo establecer la conexión SMB"}]
fields: "Initiated Image SourceIp SourcePort DestinationIp DestinationPort Protocol"
---

La muestra vincula explorer.exe en WS01 con el puerto 445 de FS01. El lector usa `Initiated` y los puertos para orientar la conexión. Selecciona solo los puertos de servicio definidos en el código.

## Qué contrastar

Cruza la hora y el par de direcciones con el registro del servidor. Si quieres identificar la instancia exacta del proceso, conserva ProcessGuid del Sysmon original. La conexión no acredita una autenticación.
