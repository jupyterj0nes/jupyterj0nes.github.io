---
layout: "masstin-source"
lang: "es"
ref: "ma-smbclient-30806"
permalink: "/es/artifacts/masstin/smbclient-30806/"
title: "30806 · Sesión SMB restablecida"
description: "WS01 ha recuperado una sesión con FS01. Este evento explica por qué vuelve a verse tráfico tras un corte aunque no haya una nueva acción del usuario."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30806"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30805", "name": "30805 · Pérdida de la sesión SMB"}, {"slug": "smbclient-30808", "name": "30808 · Reconexión al recurso compartido"}]
fields: "ServerName UserName"
---

WS01 ha recuperado una sesión con FS01. Este evento explica por qué vuelve a verse tráfico tras un corte aunque no haya una nueva acción del usuario.

## Qué contrastar

Localiza el 30805 anterior y revisa si también se recuperó cada recurso con 30808. Una conexión de sesión restablecida deja abierta la pregunta de qué ficheros se volvieron a usar.
