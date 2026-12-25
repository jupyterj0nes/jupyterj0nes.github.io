---
layout: "masstin-source"
lang: "es"
ref: "ma-palo-alto-globalprotect"
permalink: "/es/artifacts/masstin/palo-alto-globalprotect/"
title: "GlobalProtect · Portal, autenticación y registro"
description: "La fase de portal y el registro en la pasarela pueden producir varias filas de éxito. El nombre de destino se obtiene del componente que generó cada evento. Un registro de cliente y una autenticación pueden formar parte de un único acceso."
system: "YAML"
source_path: "rules/vpn/palo-alto-globalprotect.yaml"
artifacts: ["GP-GW-AUTH-SUCC", "GP-GW-REGIST-SUCC", "GP-AUTH-FAIL", "GP-GW-LOGOUT", "GP-PORTAL-AUTH-SUCC"]
action: "parse-custom"
search_ids: "portal_name gateway_name object_name srcuser FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "palo-alto-traffic", "name": "PAN-OS · Tráfico asociado a un usuario"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "portal_name gateway_name object_name srcuser"
---

La fase de portal y el registro en la pasarela pueden producir varias filas de éxito. El nombre de destino se obtiene del componente que generó cada evento. Un registro de cliente y una autenticación pueden formar parte de un único acceso.

## Qué contrastar

Ordena por usuario, equipo y hora. Distingue la IP externa de la dirección asignada y comprueba la sesión de tráfico en la pasarela antes de asociar el acceso con un servidor concreto.
