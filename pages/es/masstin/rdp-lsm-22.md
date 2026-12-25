---
layout: "masstin-source"
lang: "es"
ref: "ma-rdp-lsm-22"
permalink: "/es/artifacts/masstin/rdp-lsm-22/"
title: "22 · Inicio del entorno de la sesión RDP"
description: "El administrador de sesiones recibió la notificación de inicio del shell. En el CSV tiene la misma categoría que el 21. Contar ambos como dos usuarios conectados duplica un único acceso."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["22"]
action: "parse-windows"
search_ids: "SessionID User Address Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-21", "name": "21 · Inicio de sesión en LocalSessionManager"}, {"slug": "rdp-lsm-24", "name": "24 · Desconexión sin cerrar el escritorio"}]
fields: "SessionID User Address"
---

El administrador de sesiones recibió la notificación de inicio del shell. En el CSV tiene la misma categoría que el 21. Contar ambos como dos usuarios conectados duplica un único acceso.

## Qué contrastar

Calcula el intervalo desde el 21 con el mismo `SessionID`. Para saber qué programa llegó a ejecutarse revisa los registros de creación de procesos del destino.
