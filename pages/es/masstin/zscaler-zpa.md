---
layout: "masstin-source"
lang: "es"
ref: "ma-zscaler-zpa"
permalink: "/es/artifacts/masstin/zscaler-zpa/"
title: "Zscaler ZPA · Sesión y conexión a una aplicación"
description: "La autenticación del usuario y la conexión a una aplicación generan registros diferentes. El destino puede ser un nodo del servicio en una fila y el nombre o la IP del servidor en la siguiente."
system: "YAML"
source_path: "rules/json/zscaler-zpa.yaml"
artifacts: ["ZPA-AUTH", "ZPA-AUTH-FAIL", "ZPA-DISCONNECT", "ZPA-CONNECT"]
action: "parse-custom"
search_ids: "UserStatus UserActivity server_ip host zen CONNECT FAILED_LOGON LOGOFF SUCCESSFUL_LOGON json"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cloudflare-access", "name": "Cloudflare Access · Decisión sobre una aplicación"}, {"slug": "palo-alto-traffic", "name": "PAN-OS · Tráfico asociado a un usuario"}]
fields: "UserStatus UserActivity server_ip host zen"
---

La autenticación del usuario y la conexión a una aplicación generan registros diferentes. El destino puede ser un nodo del servicio en una fila y el nombre o la IP del servidor en la siguiente.

## Qué contrastar

Separa las etiquetas `ZPA-AUTH` y `ZPA-CONNECT` al construir la secuencia. Para afirmar una sesión dentro de la aplicación busca la identidad y el intervalo en su registro de acceso.
