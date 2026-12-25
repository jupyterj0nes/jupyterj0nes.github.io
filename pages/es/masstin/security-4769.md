---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4769"
permalink: "/es/artifacts/masstin/security-4769/"
title: "4769 · Ticket de servicio de Kerberos"
description: "En esta fila dst_computer es DC01 y detail contiene FS01$. El primero expide el ticket y el segundo es el nombre de servicio registrado. Una cuenta de máquina puede representar varios servicios."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4769"]
action: "parse-windows"
search_ids: "ServiceName Status TargetUserName IpAddress Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4768", "name": "4768 · Petición de TGT a Kerberos"}, {"slug": "security-5145", "name": "5145 · Comprobación de acceso a un objeto SMB"}]
fields: "ServiceName Status TargetUserName IpAddress"
---

En esta fila `dst_computer` es DC01 y `detail` contiene `FS01$`. El primero expide el ticket y el segundo es el nombre de servicio registrado. Una cuenta de máquina puede representar varios servicios.

## Qué contrastar

Contrasta la cuenta y la IP con el 4624 de FS01. Para atribuir una lectura a un recurso compartido necesitas además evidencia de acceso. El ticket pudo quedar en caché sin utilizarse.
