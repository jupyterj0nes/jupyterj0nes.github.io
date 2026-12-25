---
layout: "masstin-source"
lang: "es"
ref: "ma-user-auth"
permalink: "/es/artifacts/masstin/user-auth/"
title: "Audit USER_AUTH · Resultado de PAM"
description: "La muestra solo contiene una autenticación PAM fallida. El lector reserva USER_AUTH para ficheros en los que no ha encontrado USER_LOGIN. El resultado depende del conjunto de registros que se conserve en ese fichero."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_AUTH"
artifacts: ["SSH_SUCCESS", "SSH_FAILED"]
action: "parse-linux"
search_ids: "op acct pid addr res FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}, {"slug": "pam", "name": "pam_unix · Fallo durante la autenticación SSH"}]
fields: "op acct pid addr res"
---

La muestra solo contiene una autenticación PAM fallida. El lector reserva `USER_AUTH` para ficheros en los que no ha encontrado `USER_LOGIN`. El resultado depende del conjunto de registros que se conserve en ese fichero.

## Qué contrastar

Compara op con el resultado posterior. El rechazo de una clave ofrecida puede preceder a otra clave aceptada. Comprueba el final de la conexión antes de contar el intento.
