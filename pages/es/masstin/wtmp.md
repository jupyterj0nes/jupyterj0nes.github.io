---
layout: "masstin-source"
lang: "es"
ref: "ma-wtmp"
permalink: "/es/artifacts/masstin/wtmp/"
title: "wtmp · Historial de sesiones y cierres"
description: "El registro USER_PROCESS de la muestra conserva usuario, terminal, hora y origen. Un DEAD_PROCESS posterior puede aportar el cierre sin repetir todos esos datos. Masstin asocia los registros de la terminal."
system: "Linux"
source_path: "/var/log/wtmp"
artifacts: ["LOGIN", "LOGOUT"]
action: "parse-linux"
search_ids: "ut_type ut_pid ut_line ut_user ut_host ut_tv SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "utmp", "name": "utmp · Sesiones presentes en la captura"}, {"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}]
fields: "ut_type ut_pid ut_line ut_user ut_host ut_tv"
---

El registro USER_PROCESS de la muestra conserva usuario, terminal, hora y origen. Un DEAD_PROCESS posterior puede aportar el cierre sin repetir todos esos datos. Masstin asocia los registros de la terminal.

## Qué contrastar

Comprueba los reinicios y las rotaciones antes de calcular duraciones. El lector admite estructuras de 384 y 400 bytes. Un desfase creciente entre filas suele justificar revisar el tamaño elegido.
