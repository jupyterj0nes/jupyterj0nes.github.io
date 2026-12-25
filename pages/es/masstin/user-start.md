---
layout: "masstin-source"
lang: "es"
ref: "ma-user-start"
permalink: "/es/artifacts/masstin/user-start/"
title: "Audit USER_START · Relación entre PID y sesión"
description: "Una apertura correcta con PID y sesión válidos puede asociar el proceso con ses. El lector guarda esa relación para enlazar conexiones salientes. USER_START no añade por sí solo otro inicio al CSV."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_START"
artifacts: ["USER_START"]
action: "parse-linux"
search_ids: "pid ses addr res msg"
image: "/assets/images/social/masstin.png"
related: [{"slug": "audit-connect", "name": "Audit SYSCALL y SOCKADDR · Conexión saliente"}, {"slug": "user-end", "name": "Audit USER_END · Fin de sesión PAM"}]
fields: "pid ses addr res msg"
---

Una apertura correcta con PID y sesión válidos puede asociar el proceso con `ses`. El lector guarda esa relación para enlazar conexiones salientes. `USER_START` no añade por sí solo otro inicio al CSV.

## Qué contrastar

La muestra contiene únicamente el inicio de PAM. Para ver el efecto de la asociación compara el `logon_id` de AUDIT_CONNECT con el PID y la sesión del registro de apertura.
