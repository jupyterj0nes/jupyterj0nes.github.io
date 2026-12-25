---
layout: "masstin-source"
lang: "es"
ref: "ma-user-err"
permalink: "/es/artifacts/masstin/user-err/"
title: "Audit USER_ERR · Error de la capa de usuario"
description: "El evento indica un error en espacio de usuario. Para la línea de prueba, con dirección remota y operación PAM, el lector de respaldo genera SSH_FAILED. Otros mensajes USER_ERR pueden quedar fuera."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_ERR"
artifacts: ["SSH_SUCCESS", "SSH_FAILED"]
action: "parse-linux"
search_ids: "op addr acct res pid FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-auth", "name": "Audit USER_AUTH · Resultado de PAM"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}]
fields: "op addr acct res pid"
---

El evento indica un error en espacio de usuario. Para la línea de prueba, con dirección remota y operación PAM, el lector de respaldo genera `SSH_FAILED`. Otros mensajes USER_ERR pueden quedar fuera.

## Qué contrastar

Conserva op, el ejecutable y `res` del original. Busca `USER_LOGIN` en el mismo fichero antes de interpretar una diferencia entre el recuento en bruto y el CSV.
