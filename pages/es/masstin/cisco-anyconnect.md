---
layout: "masstin-source"
lang: "es"
ref: "ma-cisco-anyconnect"
permalink: "/es/artifacts/masstin/cisco-anyconnect/"
title: "Cisco AnyConnect · Sesión principal y canal SVC"
description: "Los mensajes 113039 y 722022 pueden describir la sesión principal y el establecimiento de su canal. Ambos pueden llegar a la tabla con categoría de éxito en un solo acceso."
system: "YAML"
source_path: "rules/vpn/cisco-anyconnect.yaml"
artifacts: ["ASA-113039", "ASA-722022", "ASA-722023", "ASA-113019"]
action: "parse-custom"
search_ids: "113039 722022 722023 113019 SVC LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cisco-asa", "name": "Cisco ASA · AAA, administración y WebVPN"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "113039 722022 722023 113019 SVC"
---

Los mensajes `113039` y `722022` pueden describir la sesión principal y el establecimiento de su canal. Ambos pueden llegar a la tabla con categoría de éxito en un solo acceso.

## Qué contrastar

Compara grupo, usuario y dirección antes de sumar sesiones. Contrasta el cierre de `SVC` `722023` con el resumen de terminación `113019` para saber qué intervalo estás midiendo.
