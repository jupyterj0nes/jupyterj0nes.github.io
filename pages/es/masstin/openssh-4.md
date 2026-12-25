---
layout: "masstin-source"
lang: "es"
ref: "ma-openssh-4"
permalink: "/es/artifacts/masstin/openssh-4/"
title: "OpenSSH 4 · Método y sesión en Windows"
description: "El texto Accepted publickey vincula ana con 192.0.2.15. El valor 802 es el PID que trae la muestra. Aquí logon_id identifica el proceso de sshd, con una numeración distinta de Security."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\OpenSSH%4Operational.evtx"
artifacts: ["4"]
action: "parse-windows"
search_ids: "payload Execution.ProcessID Channel OpenSSH/Operational EVTX  SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "openssh-3", "name": "OpenSSH 3 · Mensajes de error de sshd"}, {"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}]
fields: "payload Execution.ProcessID Channel"
---

El texto Accepted publickey vincula ana con 192.0.2.15. El valor 802 es el PID que trae la muestra. Aquí `logon_id` identifica el proceso de `sshd`, con una numeración distinta de Security.

## Qué contrastar

Localiza la desconexión del mismo PID dentro del intervalo de la conexión. Un mensaje sin resultado puede acabar en `CONNECT` aunque también lleve el ID `4`.
