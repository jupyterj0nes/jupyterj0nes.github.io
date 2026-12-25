---
layout: "masstin-source"
lang: "es"
ref: "ma-user-end"
permalink: "/es/artifacts/masstin/user-end/"
title: "Audit USER_END · Fin de sesión PAM"
description: "USER_END describe el cierre. En la muestra res=success indica que la operación de cierre se completó. Masstin la lleva a LOGOUT y utiliza LOGOFF como categoría."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_END"
artifacts: ["LOGOUT"]
action: "parse-linux"
search_ids: "ses pid addr acct res LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}, {"slug": "wtmp", "name": "wtmp · Historial de sesiones y cierres"}]
fields: "ses pid addr acct res"
---

`USER_END` describe el cierre. En la muestra `res`=success indica que la operación de cierre se completó. Masstin la lleva a `LOGOUT` y utiliza `LOGOFF` como categoría.

## Qué contrastar

Recupera el `USER_LOGIN` de la misma sesión de auditoría en ese equipo. Una rotación puede dejar el cierre en un fichero y la apertura en otro.
