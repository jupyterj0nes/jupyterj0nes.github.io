---
layout: "masstin-source"
lang: "es"
ref: "ma-cloudflare-access"
permalink: "/es/artifacts/masstin/cloudflare-access/"
title: "Cloudflare Access · Decisión sobre una aplicación"
description: "La regla usa la aplicación como destino. Una denegación indica una decisión de acceso. El valor FAILED_LOGON de la tabla no basta para decidir que el proveedor de identidad rechazó la contraseña."
system: "YAML"
source_path: "rules/json/cloudflare-access.yaml"
artifacts: ["CF-ACCESS-DENIED", "CF-ACCESS-LOGIN", "CF-ACCESS-LOGOUT"]
action: "parse-custom"
search_ids: "AccessRequests AppDomain Email Action Allowed IPAddress FAILED_LOGON LOGOFF SUCCESSFUL_LOGON json"
image: "/assets/images/social/masstin.png"
related: [{"slug": "zscaler-zpa", "name": "Zscaler ZPA · Sesión y conexión a una aplicación"}, {"slug": "squid", "name": "Squid · Peticiones y túneles CONNECT"}]
fields: "AccessRequests AppDomain Email Action Allowed IPAddress"
---

La regla usa la aplicación como destino. Una denegación indica una decisión de acceso. El valor `FAILED_LOGON` de la tabla no basta para decidir que el proveedor de identidad rechazó la contraseña.

## Qué contrastar

Busca la decisión y la política en el documento original. Para verificar que el usuario llegó a la aplicación compara su registro de solicitudes con la hora de la decisión.
