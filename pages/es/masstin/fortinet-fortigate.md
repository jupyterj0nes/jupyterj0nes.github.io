---
layout: "masstin-source"
lang: "es"
ref: "ma-fortinet-fortigate"
permalink: "/es/artifacts/masstin/fortinet-fortigate/"
title: "FortiGate · Administración y autenticación de usuarios"
description: "Las filas administrativas describen el acceso al dispositivo. La autenticación de usuario puede proceder de otro servicio del mismo FortiGate. La etiqueta de evento permite separar ambas actividades."
system: "YAML"
source_path: "rules/firewall/fortinet-fortigate.yaml"
artifacts: ["FORTI-ADMIN-LOGIN", "FORTI-ADMIN-LOGIN-FAIL", "FORTI-ADMIN-LOGOUT", "FORTI-USER-AUTH"]
action: "parse-custom"
search_ids: "devname user srcip action status FAILED_LOGON LOGOFF SUCCESSFUL_LOGON firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "fortinet-ssl-vpn", "name": "FortiGate · Apertura y cierre de SSL VPN"}, {"slug": "checkpoint-admin", "name": "Check Point · Acceso de administración"}]
fields: "devname user srcip action status"
---

Las filas administrativas describen el acceso al dispositivo. La autenticación de usuario puede proceder de otro servicio del mismo FortiGate. La etiqueta de evento permite separar ambas actividades.

## Qué contrastar

Comprueba el dispositivo, la interfaz y el ámbito virtual en el registro original. Si la misma cuenta aparece en SSL VPN, localiza la evidencia de apertura del túnel antes de vincular ambas sesiones.
