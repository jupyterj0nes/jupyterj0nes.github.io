---
layout: "masstin-source"
lang: "es"
ref: "ma-fortinet-ssl-vpn"
permalink: "/es/artifacts/masstin/fortinet-ssl-vpn/"
title: "FortiGate · Apertura y cierre de SSL VPN"
description: "El concentrador puede registrar una dirección pública de origen y otra interna asignada al túnel. La regla separa los fallos de inicio de la apertura y el cierre del túnel."
system: "YAML"
source_path: "rules/vpn/fortinet-ssl-vpn.yaml"
artifacts: ["FORTI-VPN-TUNNEL-UP", "FORTI-VPN-LOGIN-FAIL", "FORTI-VPN-TUNNEL-DOWN"]
action: "parse-custom"
search_ids: "devname remip tunnelip tunnelid tunnel-up tunnel-down FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "fortinet-fortigate", "name": "FortiGate · Administración y autenticación de usuarios"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "devname remip tunnelip tunnelid tunnel-up tunnel-down"
---

El concentrador puede registrar una dirección pública de origen y otra interna asignada al túnel. La regla separa los fallos de inicio de la apertura y el cierre del túnel.

## Qué contrastar

Recupera el identificador de túnel cuando exista. Para comparar con un inicio de Windows usa la dirección que el servidor podía ver durante la concesión y conserva la pública en la evidencia VPN.
