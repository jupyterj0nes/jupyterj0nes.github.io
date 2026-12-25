---
layout: "masstin-source"
lang: "es"
ref: "ma-smbclient-30805"
permalink: "/es/artifacts/masstin/smbclient-30805/"
title: "30805 · Pérdida de la sesión SMB"
description: "Aquí se pierde la sesión del cliente con el servidor. El servidor puede seguir ofreciendo el recurso a otras cuentas. La fila no trae un logon_id de Security con el que cerrar otras sesiones."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30805"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30806", "name": "30806 · Sesión SMB restablecida"}, {"slug": "smbclient-30804", "name": "30804 · Corte de una conexión de red SMB"}]
fields: "ServerName UserName"
---

Aquí se pierde la sesión del cliente con el servidor. El servidor puede seguir ofreciendo el recurso a otras cuentas. La fila no trae un `logon_id` de Security con el que cerrar otras sesiones.

## Qué contrastar

Busca un 30806 con el mismo par de máquinas. Si hay varias sesiones simultáneas, recupera los identificadores adicionales del evento original antes de calcular cuánto duró el corte.
