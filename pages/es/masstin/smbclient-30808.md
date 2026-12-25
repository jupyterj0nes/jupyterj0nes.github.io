---
layout: "masstin-source"
lang: "es"
ref: "ma-smbclient-30808"
permalink: "/es/artifacts/masstin/smbclient-30808/"
title: "30808 · Reconexión al recurso compartido"
description: "El cliente volvió a conectar el recurso Docs. En el grafo el sentido sigue siendo WS01 hacia FS01. El evento no dice que se haya vuelto a abrir el fichero anterior."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30808"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30807", "name": "30807 · Pérdida de un recurso compartido"}, {"slug": "security-5145", "name": "5145 · Comprobación de acceso a un objeto SMB"}]
fields: "ServerName UserName"
---

El cliente volvió a conectar el recurso Docs. En el grafo el sentido sigue siendo WS01 hacia FS01. El evento no dice que se haya vuelto a abrir el fichero anterior.

## Qué contrastar

Delimita el corte con 30807. Para saber qué ruta se consultó después de la recuperación busca los 5145 de FS01 posteriores a la reconexión.
