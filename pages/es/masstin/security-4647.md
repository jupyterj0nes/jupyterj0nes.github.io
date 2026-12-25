---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4647"
permalink: "/es/artifacts/masstin/security-4647/"
title: "4647 · Solicitud de cierre de sesión"
description: "Windows registró que la cuenta inició el cierre. El momento en que desaparece la sesión puede ser posterior. El lector usa LOGOFF también para 4634, así que conserva el identificador original del evento."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4647"]
action: "parse-windows"
search_ids: "TargetLogonId TargetDomainName TargetUserName Security EVTX  Security.evtx LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4634", "name": "4634 · Fin de una sesión"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "TargetLogonId TargetDomainName TargetUserName"
---

Windows registró que la cuenta inició el cierre. El momento en que desaparece la sesión puede ser posterior. El lector usa `LOGOFF` también para 4634, así que conserva el identificador original del evento.

## Qué contrastar

En la muestra el 4624 aporta el origen. Si también encuentras 4634 para el mismo equipo y `logon_id`, anota una sola sesión con dos marcas de cierre. No sumes dos salidas.
