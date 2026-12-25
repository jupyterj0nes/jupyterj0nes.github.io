---
layout: "masstin-source"
lang: "es"
ref: "ma-pam"
permalink: "/es/artifacts/masstin/pam/"
title: "pam_unix · Fallo durante la autenticación SSH"
description: "El módulo local puede fallar antes de que otro módulo acepte una cuenta de directorio. La muestra contiene solo el fallo de PAM. Masstin lo utiliza como respaldo y escribe pam en detail."
system: "Linux"
source_path: "/var/log/auth.log · /var/log/secure · /var/log/messages"
artifacts: ["SSH_FAILED"]
action: "parse-linux"
search_ids: "pam_unix sshd:auth rhost user FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}, {"slug": "user-auth", "name": "Audit USER_AUTH · Resultado de PAM"}]
fields: "pam_unix sshd:auth rhost user"
---

El módulo local puede fallar antes de que otro módulo acepte una cuenta de directorio. La muestra contiene solo el fallo de PAM. Masstin lo utiliza como respaldo y escribe pam en `detail`.

## Qué contrastar

Busca el resultado final de `sshd`. Si el mismo proceso registra Accepted, evita clasificar el acceso completo a partir del primer mensaje de `pam_unix`. Conserva la secuencia de módulos en tus notas.
