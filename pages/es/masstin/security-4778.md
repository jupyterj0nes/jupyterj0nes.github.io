---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4778"
permalink: "/es/artifacts/masstin/security-4778/"
title: "4778 · Reconexión a una sesión"
description: "La sesión existente vuelve a estar conectada. La cuenta y el origen vienen de AccountName, ClientName y ClientAddress. El lector asigna tipo 10 si falta el tipo original."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4778"]
action: "parse-windows"
search_ids: "LogonID AccountName ClientName ClientAddress SessionName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4779", "name": "4779 · Desconexión de la estación"}, {"slug": "rdp-lsm-25", "name": "25 · Reconexión al escritorio existente"}]
fields: "LogonID AccountName ClientName ClientAddress SessionName"
---

La sesión existente vuelve a estar conectada. La cuenta y el origen vienen de `AccountName`, `ClientName` y `ClientAddress`. El lector asigna tipo 10 si falta el tipo original.

## Qué contrastar

Compara el origen con el 4779 previo del mismo `LogonID`. Si cambia, revisa el nombre de sesión y la dirección que registra LocalSessionManager 25. El ID de sesión de RDP usa otra numeración.
