---
layout: "masstin-source"
lang: "es"
ref: "ma-checkpoint-remote-access"
permalink: "/es/artifacts/masstin/checkpoint-remote-access/"
title: "Check Point · Acceso remoto por VPN"
description: "La regla identifica el acceso remoto en los mensajes del concentrador. El destino de la fila es la pasarela. El equipo interno al que se conectó después el usuario puede aparecer en otro registro."
system: "YAML"
source_path: "rules/vpn/checkpoint-remote-access.yaml"
artifacts: ["CP-RA-LOGIN-FAIL", "CP-RA-LOGIN", "CP-RA-LOGOUT"]
action: "parse-custom"
search_ids: "hostname user src login logout FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "checkpoint-admin", "name": "Check Point · Acceso de administración"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "hostname user src login logout"
---

La regla identifica el acceso remoto en los mensajes del concentrador. El destino de la fila es la pasarela. El equipo interno al que se conectó después el usuario puede aparecer en otro registro.

## Qué contrastar

Cruza la identidad con la asignación de IP del túnel en ese intervalo. Si hay reconexiones, mantén cada periodo de asignación separado para evitar atribuir la IP a dos usuarios.
