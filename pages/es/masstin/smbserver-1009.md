---
layout: "masstin-source"
lang: "es"
ref: "ma-smbserver-1009"
permalink: "/es/artifacts/masstin/smbserver-1009/"
title: "1009 · Acceso anónimo denegado en SMB"
description: "El servidor denegó una petición anónima. La fila puede tener origen y destino, y carecer de cuenta. Aquí WS01 procede del valor ClientName una vez eliminado el prefijo UNC."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBServer%4Security.evtx"
artifacts: ["1009"]
action: "parse-windows"
search_ids: "ClientName ClientAddress Microsoft-Windows-SMBServer/Security EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbserver-551", "name": "551 · Autenticación rechazada por el servidor SMB"}, {"slug": "smbclient-31001", "name": "31001 · Fallo de autenticación visto por el cliente SMB"}]
fields: "ClientName ClientAddress"
---

El servidor denegó una petición anónima. La fila puede tener origen y destino, y carecer de cuenta. Aquí WS01 procede del valor `ClientName` una vez eliminado el prefijo UNC.

## Qué contrastar

Revisa los registros del cliente antes de asociar el intento con una persona. Un 551 de una cuenta identificada en el mismo segundo es otro dato y se debe conservar por separado.
