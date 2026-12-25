---
layout: "masstin-source"
lang: "es"
ref: "ma-utmp"
permalink: "/es/artifacts/masstin/utmp/"
title: "utmp · Sesiones presentes en la captura"
description: "El fichero recoge el estado de las terminales en un momento determinado. La hora de LOGIN describe la entrada registrada. No equivale al instante en que se copió el fichero."
system: "Linux"
source_path: "/run/utmp · /var/run/utmp"
artifacts: ["LOGIN", "LOGOUT"]
action: "parse-linux"
search_ids: "ut_type ut_pid ut_line ut_host ut_tv SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "wtmp", "name": "wtmp · Historial de sesiones y cierres"}, {"slug": "lastlog", "name": "lastlog · Último acceso de cada UID"}]
fields: "ut_type ut_pid ut_line ut_host ut_tv"
---

El fichero recoge el estado de las terminales en un momento determinado. La hora de `LOGIN` describe la entrada registrada. No equivale al instante en que se copió el fichero.

## Qué contrastar

Anota cuándo se adquirió /run y comprueba si el PID y la terminal aparecen en `wtmp`. Una imagen de un equipo apagado puede carecer del contenido volátil de /run.
