---
layout: "masstin-source"
lang: "es"
ref: "ma-journal"
permalink: "/es/artifacts/masstin/journal/"
title: "journald · Mensajes SSH del journal binario"
description: "El lector extrae los mensajes de sshd desde los ficheros binarios del journal, incluidos los que terminan en .journal~. Un Accepted y un Disconnected pueden corresponder al inicio y al final del mismo proceso."
system: "Linux"
source_path: "/var/log/journal/ · /run/log/journal/ · *.journal · *.journal~"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "MESSAGE _PID _COMM SYSLOG_IDENTIFIER __REALTIME_TIMESTAMP"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}, {"slug": "secure", "name": "secure · Autenticación SSH en Red Hat"}]
fields: "MESSAGE _PID _COMM SYSLOG_IDENTIFIER __REALTIME_TIMESTAMP"
---

El lector extrae los mensajes de `sshd` desde los ficheros binarios del journal, incluidos los que terminan en .journal~. Un Accepted y un Disconnected pueden corresponder al inicio y al final del mismo proceso.

## Qué contrastar

Comprueba qué parte de la captura procede de /run y cuál de /var. Si el texto de secure reproduce el mismo mensaje, compara PID, hora y dirección. Dos soportes pueden conservar un único inicio.

## Ejemplo con datos ficticios

En LN01 aparecen dos mensajes `Accepted` para ana desde `192.0.2.15` a las 08:30:00 UTC. El journal conserva `_PID=824` y auth.log muestra `sshd[824]`. Si también coinciden el puerto y el método de autenticación, cuenta una autenticación con dos fuentes.
