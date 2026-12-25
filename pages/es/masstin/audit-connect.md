---
layout: "masstin-source"
lang: "es"
ref: "ma-audit-connect"
permalink: "/es/artifacts/masstin/audit-connect/"
title: "Audit SYSCALL y SOCKADDR · Conexión saliente"
description: "La muestra enlaza el syscall y la dirección mediante el mismo segundo y número de serie. La sesión 5 permite volver al PID 809 del inicio. El sentido cambia y LN01 pasa a ser el origen."
system: "Linux"
source_path: "/var/log/audit/audit.log · SYSCALL + SOCKADDR"
artifacts: ["AUDIT_CONNECT"]
action: "parse-linux"
search_ids: "msg syscall success exit ses auid comm saddr CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}, {"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}]
fields: "msg syscall success exit ses auid comm saddr"
---

La muestra enlaza el `syscall` y la dirección mediante el mismo segundo y número de serie. La sesión 5 permite volver al PID 809 del inicio. El sentido cambia y LN01 pasa a ser el origen.

## Qué contrastar

Comprueba el valor de `exit`. El lector contempla también una conexión en curso. Para confirmar un inicio en 192.0.2.40 necesitas la respuesta del servicio de ese equipo.
