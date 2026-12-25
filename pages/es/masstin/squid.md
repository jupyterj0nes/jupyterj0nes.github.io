---
layout: "masstin-source"
lang: "es"
ref: "ma-squid"
permalink: "/es/artifacts/masstin/squid/"
title: "Squid · Peticiones y túneles CONNECT"
description: "Squid puede registrar una petición HTTP, el destino de un túnel o una denegación. El destino de CONNECT suele identificar host y puerto. La fila por sí sola no revela el contenido protegido del túnel."
system: "YAML"
source_path: "rules/proxy/squid.yaml"
artifacts: ["SQUID-CONNECT", "SQUID-HTTP", "SQUID-DENIED"]
action: "parse-custom"
search_ids: "access.log TCP_DENIED CONNECT HTTP target URL CONNECT FAILED_LOGON proxy"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cloudflare-access", "name": "Cloudflare Access · Decisión sobre una aplicación"}, {"slug": "palo-alto-traffic", "name": "PAN-OS · Tráfico asociado a un usuario"}]
fields: "access.log TCP_DENIED CONNECT HTTP target URL"
---

Squid puede registrar una petición `HTTP`, el destino de un túnel o una denegación. El destino de `CONNECT` suele identificar host y puerto. La fila por sí sola no revela el contenido protegido del túnel.

## Qué contrastar

Vuelve al código de respuesta y al resultado de Squid. Un rechazo por una ACL puede aparecer como `FAILED_LOGON` en esta regla sin que haya mediado un error de contraseña.
