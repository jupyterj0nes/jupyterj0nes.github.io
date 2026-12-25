---
layout: "masstin-source"
lang: "es"
ref: "ma-messages"
permalink: "/es/artifacts/masstin/messages/"
title: "messages · Usuario SSH desconocido"
description: "En esta rotación solo queda el aviso Invalid user. Al no haber una línea final de fallo para esa conexión, el lector crea una fila SSH_FAILED con el detalle ssh/invalid-user."
system: "Linux"
source_path: "/var/log/messages"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "sshd Invalid user Failed PID FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "secure", "name": "secure · Autenticación SSH en Red Hat"}, {"slug": "journal", "name": "journald · Mensajes SSH del journal binario"}]
fields: "sshd Invalid user Failed PID"
---

En esta rotación solo queda el aviso `Invalid` user. Al no haber una línea final de fallo para esa conexión, el lector crea una fila `SSH_FAILED` con el detalle `ssh/invalid-user`.

## Qué contrastar

Busca una línea `Failed` para el mismo `PID` antes de sumar otro fallo. Comprueba también si rsyslog escribió el mismo mensaje en secure o si procede del journal.
