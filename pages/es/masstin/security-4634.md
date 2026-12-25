---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4634"
permalink: "/es/artifacts/masstin/security-4634/"
title: "4634 · Fin de una sesión"
description: "El cierre suele llegar sin dirección de origen. En el ejemplo, masstin toma la dirección del 4624 anterior en FS01. El número 0x731 solo tiene sentido en el equipo que abrió la sesión."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4634"]
action: "parse-windows"
search_ids: "TargetLogonId TargetUserName LogonType Security EVTX  Security.evtx LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}, {"slug": "security-4647", "name": "4647 · Solicitud de cierre de sesión"}]
fields: "TargetLogonId TargetUserName LogonType"
---

El cierre suele llegar sin dirección de origen. En el ejemplo, masstin toma la dirección del 4624 anterior en FS01. El número `0x731` solo tiene sentido en el equipo que abrió la sesión.

## Qué contrastar

La muestra contiene la apertura y el cierre. Si analizas solo el segundo registro sin origen, puede quedar fuera de la tabla. Resta las horas de ambos eventos para medir la vida de la sesión, no el tiempo efectivo de trabajo.
