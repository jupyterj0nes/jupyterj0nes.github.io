---
layout: "masstin-source"
lang: "es"
ref: "ma-openssh-3"
permalink: "/es/artifacts/masstin/openssh-3/"
title: "OpenSSH 3 · Mensajes de error de sshd"
description: "En este ejemplo el mensaje de sshd indica que la contraseña no fue aceptada. El lector clasifica el texto de payload. El número 3 por sí solo no determina el resultado y también existe en Sysmon."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\OpenSSH%4Operational.evtx"
artifacts: ["3"]
action: "parse-windows"
search_ids: "payload Execution.ProcessID Channel OpenSSH/Operational EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "openssh-4", "name": "OpenSSH 4 · Método y sesión en Windows"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Proceso y conexión de red"}]
fields: "payload Execution.ProcessID Channel"
---

En este ejemplo el mensaje de `sshd` indica que la contraseña no fue aceptada. El lector clasifica el texto de `payload`. El número `3` por sí solo no determina el resultado y también existe en Sysmon.

## Qué contrastar

Busca otras líneas del mismo proceso en ese equipo. Un anuncio de usuario inválido y el fallo posterior pueden pertenecer a un único intento. Comprueba el método que quedó en `detail`.
