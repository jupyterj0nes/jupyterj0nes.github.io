---
layout: "masstin-source"
lang: "es"
ref: "ma-security-5145"
permalink: "/es/artifacts/masstin/security-5145/"
title: "5145 · Comprobación de acceso a un objeto SMB"
description: "Windows comprobó los permisos sobre agenda.txt. Masstin junta el recurso y la ruta relativa en detail. La etiqueta SUCCESSFUL_LOGON de este lector no determina si se concedió el acceso solicitado ni si se leyeron bytes."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["5145"]
action: "parse-windows"
search_ids: "ShareName RelativeTargetName SubjectLogonId AccessMask AccessList Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Acceso a un recurso compartido"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "ShareName RelativeTargetName SubjectLogonId AccessMask AccessList"
---

Windows comprobó los permisos sobre agenda.txt. Masstin junta el recurso y la ruta relativa en `detail`. La etiqueta `SUCCESSFUL_LOGON` de este lector no determina si se concedió el acceso solicitado ni si se leyeron bytes.

## Qué contrastar

La vista de conexiones puede conservar solo el primer objeto por sesión y recurso. Para reconstruir la lista completa vuelve a Security.evtx y revisa cada ruta, los permisos solicitados y el resultado de auditoría.
