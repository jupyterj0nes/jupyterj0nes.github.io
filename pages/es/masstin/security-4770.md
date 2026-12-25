---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4770"
permalink: "/es/artifacts/masstin/security-4770/"
title: "4770 · Renovación de un ticket"
description: "La marca de DC01 corresponde a la renovación de un ticket de servicio. Masstin conserva el servicio en detail y utiliza la misma categoría de éxito que para otras operaciones de Kerberos."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4770"]
action: "parse-windows"
search_ids: "ServiceName IpAddress TargetUserName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4769", "name": "4769 · Ticket de servicio de Kerberos"}, {"slug": "security-4634", "name": "4634 · Fin de una sesión"}]
fields: "ServiceName IpAddress TargetUserName"
---

La marca de DC01 corresponde a la renovación de un ticket de servicio. Masstin conserva el servicio en `detail` y utiliza la misma categoría de éxito que para otras operaciones de Kerberos.

## Qué contrastar

Retrocede hasta el 4769 del servicio y revisa la vigencia de la sesión en el servidor. Si haces un recuento de accesos nuevos, separa las renovaciones para no inflarlo.
