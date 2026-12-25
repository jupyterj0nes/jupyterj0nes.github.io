---
layout: "masstin-source"
lang: "es"
ref: "ma-rdp-rcm-1149"
permalink: "/es/artifacts/masstin/rdp-rcm-1149/"
title: "1149 · Autenticación en RemoteConnectionManager"
description: "En la muestra Param1 contiene la cuenta, Param2 el dominio y Param3 la dirección del cliente. El lector también contempla registros con UserName y ClientName. El significado de esta fase depende de la versión y de NLA."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-RemoteConnectionManager%4Operational.evtx"
artifacts: ["1149"]
action: "parse-windows"
search_ids: "Param1 Param2 Param3 UserName ClientName Microsoft-Windows-TerminalServices-RemoteConnectionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-21", "name": "21 · Inicio de sesión en LocalSessionManager"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "Param1 Param2 Param3 UserName ClientName"
---

En la muestra `Param1` contiene la cuenta, `Param2` el dominio y `Param3` la dirección del cliente. El lector también contempla registros con `UserName` y `ClientName`. El significado de esta fase depende de la versión y de NLA.

## Qué contrastar

Para situar al usuario dentro de una sesión interactiva busca 4624 de tipo 10 y LocalSessionManager 21. Si falta el 22 deja pendiente si llegó a iniciarse el entorno gráfico.
