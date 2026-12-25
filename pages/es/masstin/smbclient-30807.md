---
layout: "masstin-source"
lang: "es"
ref: "ma-smbclient-30807"
permalink: "/es/artifacts/masstin/smbclient-30807/"
title: "30807 · Pérdida de un recurso compartido"
description: "La ruta del recurso viaja en ServerName. La muestra se divide en FS01 para el destino y Docs para detail. La incidencia queda localizada en ese recurso."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30807"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30808", "name": "30808 · Reconexión al recurso compartido"}, {"slug": "smbclient-30805", "name": "30805 · Pérdida de la sesión SMB"}]
fields: "ServerName UserName"
---

La ruta del recurso viaja en `ServerName`. La muestra se divide en FS01 para el destino y Docs para `detail`. La incidencia queda localizada en ese recurso.

## Qué contrastar

Empareja con 30808 por cliente, servidor y nombre del recurso. No cierres el intervalo de Docs con la recuperación de otro recurso de FS01.
