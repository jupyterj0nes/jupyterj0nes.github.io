---
layout: "masstin-source"
lang: "es"
ref: "ma-rdp-lsm-25"
permalink: "/es/artifacts/masstin/rdp-lsm-25/"
title: "25 · Reconexión al escritorio existente"
description: "El 25 registra la vuelta a una sesión que ya existía. La fila vuelve a llevar SUCCESSFUL_LOGON. En un recuento de sesiones nuevas, distingue este regreso del primer 21."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["25"]
action: "parse-windows"
search_ids: "SessionID User Address Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-24", "name": "24 · Desconexión sin cerrar el escritorio"}, {"slug": "security-4778", "name": "4778 · Reconexión a una sesión"}]
fields: "SessionID User Address"
---

El `25` registra la vuelta a una sesión que ya existía. La fila vuelve a llevar `SUCCESSFUL_LOGON`. En un recuento de sesiones nuevas, distingue este regreso del primer 21.

## Qué contrastar

Compara Address con el último 24 del mismo servidor y sesión. Un cambio de IP merece comprobarse en 4778 y en la asignación de direcciones antes de atribuirlo a otra persona.
