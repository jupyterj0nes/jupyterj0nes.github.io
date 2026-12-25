---
layout: "masstin-source"
lang: "es"
ref: "ma-user-login"
permalink: "/es/artifacts/masstin/user-login/"
title: "Audit USER_LOGIN · Resultado del inicio"
description: "En el ejemplo ses=5 identifica la sesión de auditoría y pid=809 identifica el proceso. La fila utiliza 809 como logon_id. Son dos claves de correlación diferentes."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_LOGIN"
artifacts: ["SSH_SUCCESS", "SSH_FAILED"]
action: "parse-linux"
search_ids: "msg pid ses acct id auid addr res SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "audit-connect", "name": "Audit SYSCALL y SOCKADDR · Conexión saliente"}, {"slug": "user-end", "name": "Audit USER_END · Fin de sesión PAM"}]
fields: "msg pid ses acct id auid addr res"
---

En el ejemplo `ses=5` identifica la sesión de auditoría y `pid=809` identifica el proceso. La fila utiliza 809 como `logon_id`. Son dos claves de correlación diferentes.

## Qué contrastar

Cuando falte `acct`, revisa `id` y `auid` y el `passwd` recogido. Sigue `ses` en los registros de conexión y comprueba si el mismo acceso quedó escrito en `sshd`.
