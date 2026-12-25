---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4779"
permalink: "/es/artifacts/masstin/security-4779/"
title: "4779 · Desconexión de la estación"
description: "Se perdió la asociación entre el cliente y la sesión. Aunque la tabla diga LOGOFF, Windows puede mantener la sesión y sus procesos en el servidor."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4779"]
action: "parse-windows"
search_ids: "AccountDomain AccountName ClientName ClientAddress LogonID Security EVTX  Security.evtx LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4778", "name": "4778 · Reconexión a una sesión"}, {"slug": "rdp-lsm-24", "name": "24 · Desconexión sin cerrar el escritorio"}]
fields: "AccountDomain AccountName ClientName ClientAddress LogonID"
---

Se perdió la asociación entre el cliente y la sesión. Aunque la tabla diga `LOGOFF`, Windows puede mantener la sesión y sus procesos en el servidor.

## Qué contrastar

Para fechar el final busca 4634 con el mismo identificador local. Si aparece antes un 4778, representa el tramo sin cliente por separado.
