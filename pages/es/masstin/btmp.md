---
layout: "masstin-source"
lang: "es"
ref: "ma-btmp"
permalink: "/es/artifacts/masstin/btmp/"
title: "btmp · Intentos de inicio fallidos"
description: "La misma estructura binaria que usa wtmp cambia de sentido al leer btmp. El lector clasifica la fila como FAILED_LOGIN. El nombre corresponde al valor presentado durante el intento."
system: "Linux"
source_path: "/var/log/btmp"
artifacts: ["FAILED_LOGIN"]
action: "parse-linux"
search_ids: "LOGIN_PROCESS USER_PROCESS ut_host ut_user ut_line FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "secure", "name": "secure · Autenticación SSH en Red Hat"}, {"slug": "messages", "name": "messages · Usuario SSH desconocido"}]
fields: "LOGIN_PROCESS USER_PROCESS ut_host ut_user ut_line"
---

La misma estructura binaria que usa `wtmp` cambia de sentido al leer btmp. El lector clasifica la fila como `FAILED_LOGIN`. El nombre corresponde al valor presentado durante el intento.

## Qué contrastar

Cruza usuario, hora y dirección con secure. Un nombre en btmp puede pertenecer a una cuenta inexistente. Para contar intentos evita sumar automáticamente la línea de `sshd` a la fila binaria.
