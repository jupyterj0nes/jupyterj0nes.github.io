---
layout: "masstin-source"
lang: "es"
ref: "ma-smbserver-551"
permalink: "/es/artifacts/masstin/smbserver-551/"
title: "551 · Autenticación rechazada por el servidor SMB"
description: "FS01 recibió una petición de WS01 para LAB\\ana. El código 0xc000006d es un error de inicio genérico. Para distinguir una cuenta desconocida de una contraseña errónea hace falta más información."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBServer%4Security.evtx"
artifacts: ["551"]
action: "parse-windows"
search_ids: "ClientName ClientAddress UserName Status Microsoft-Windows-SMBServer/Security EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4625", "name": "4625 · Motivo del inicio fallido"}, {"slug": "smbclient-31001", "name": "31001 · Fallo de autenticación visto por el cliente SMB"}]
fields: "ClientName ClientAddress UserName Status"
---

FS01 recibió una petición de WS01 para `LAB\ana`. El código `0xc000006d` es un error de inicio genérico. Para distinguir una cuenta desconocida de una contraseña errónea hace falta más información.

## Qué contrastar

Busca el `SubStatus` del 4625. Si falta `ClientName`, revisa `ClientAddress` en el original. El lector intenta extraer la IP de la estructura de socket cuando falta el nombre.
