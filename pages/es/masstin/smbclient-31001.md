---
layout: "masstin-source"
lang: "es"
ref: "ma-smbclient-31001"
permalink: "/es/artifacts/masstin/smbclient-31001/"
title: "31001 · Fallo de autenticación visto por el cliente SMB"
description: "La máquina que escribió el evento es el origen. Masstin separa el servidor del recurso en la ruta UNC y divide el dominio y el nombre de usuario. Docs aparece en detail."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Security.evtx"
artifacts: ["31001"]
action: "parse-windows"
search_ids: "ServerName ShareName UserName Microsoft-Windows-SMBClient/Security EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbserver-551", "name": "551 · Autenticación rechazada por el servidor SMB"}, {"slug": "security-4625", "name": "4625 · Motivo del inicio fallido"}]
fields: "ServerName ShareName UserName"
---

La máquina que escribió el evento es el origen. Masstin separa el servidor del recurso en la ruta UNC y divide el dominio y el nombre de usuario. Docs aparece en `detail`.

## Qué contrastar

Compara la hora con 551 y 4625 del servidor. Si coinciden cuenta y equipos, conserva las tres fuentes bajo el mismo intento en lugar de sumar tres fallos.
