---
layout: "masstin-source"
lang: "es"
ref: "ma-user-acct"
permalink: "/es/artifacts/masstin/user-acct/"
title: "Audit USER_ACCT · Comprobación de la cuenta"
description: "El módulo de cuentas puede comprobar si el acceso está permitido. Masstin reconoce la familia del registro pero evita convertir esta comprobación en otra fila de inicio. La muestra aislada deja la tabla sin eventos."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_ACCT"
artifacts: ["USER_ACCT"]
action: "parse-linux"
search_ids: "op acct addr res ses"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-auth", "name": "Audit USER_AUTH · Resultado de PAM"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}]
fields: "op acct addr res ses"
---

El módulo de cuentas puede comprobar si el acceso está permitido. Masstin reconoce la familia del registro pero evita convertir esta comprobación en otra fila de inicio. La muestra aislada deja la tabla sin eventos.

## Qué contrastar

Busca `USER_AUTH` y `USER_LOGIN` del mismo proceso. Si hay una denegación de cuenta tras una autenticación correcta, conserva ambas fases en la cronología de trabajo.
