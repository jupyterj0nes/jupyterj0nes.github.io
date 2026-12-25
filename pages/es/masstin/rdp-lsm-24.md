---
layout: "masstin-source"
lang: "es"
ref: "ma-rdp-lsm-24"
permalink: "/es/artifacts/masstin/rdp-lsm-24/"
title: "24 · Desconexión sin cerrar el escritorio"
description: "El cliente dejó de estar conectado a la sesión 4. Masstin traduce el 24 a LOGOFF para la tabla. El escritorio y sus aplicaciones pueden seguir activos."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["24"]
action: "parse-windows"
search_ids: "User Address SessionID Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-25", "name": "25 · Reconexión al escritorio existente"}, {"slug": "security-4779", "name": "4779 · Desconexión de la estación"}]
fields: "User Address SessionID"
---

El cliente dejó de estar conectado a la sesión 4. Masstin traduce el `24` a `LOGOFF` para la tabla. El escritorio y sus aplicaciones pueden seguir activos.

## Qué contrastar

Sigue el mismo número hasta un 25. Si buscas el cierre efectivo, comprueba el 23 en el EVTX original. La versión 1.5.3 no incluye el 23 entre los eventos de este canal.
