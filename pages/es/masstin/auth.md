---
layout: "masstin-source"
lang: "es"
ref: "ma-auth"
permalink: "/es/artifacts/masstin/auth/"
title: "auth.log · Clave aceptada por sshd"
description: "En LN01 el proceso 521 aceptó la clave de ana. El registro conserva la dirección que vio el servidor. Si sshd dejó un nombre resuelto, masstin utiliza src_computer en vez de inventar una IP."
system: "Linux"
source_path: "/var/log/auth.log"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "sshd Accepted publickey PID port SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "wtmp", "name": "wtmp · Historial de sesiones y cierres"}, {"slug": "journal", "name": "journald · Mensajes SSH del journal binario"}]
fields: "sshd Accepted publickey PID port"
---

En LN01 el proceso 521 aceptó la clave de ana. El registro conserva la dirección que vio el servidor. Si `sshd` dejó un nombre resuelto, masstin utiliza `src_computer` en vez de inventar una IP.

## Qué contrastar

Busca el cierre del mismo `PID` entre las rotaciones. Si aparece usuario y hora en `wtmp`, conserva las dos fuentes como observaciones del mismo acceso. El método `publickey` por sí solo no identifica la clave concreta.
