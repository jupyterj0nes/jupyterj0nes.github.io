---
layout: "masstin-source"
lang: "es"
ref: "ma-xinetd"
permalink: "/es/artifacts/masstin/xinetd/"
title: "xinetd · Arranque del servicio SSH"
description: "El registro documenta que xinetd entregó la conexión al servicio SSH. La variante que reconoce el lector incluye la dirección con el prefijo ::ffff:. La fila carece de usuario autenticado."
system: "Linux"
source_path: "/var/log/secure · /var/log/messages"
artifacts: ["SSH_CONNECT"]
action: "parse-linux"
search_ids: "START ssh pid from ::ffff: CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "messages", "name": "messages · Usuario SSH desconocido"}, {"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}]
fields: "START ssh pid from ::ffff:"
---

El registro documenta que `xinetd` entregó la conexión al servicio SSH. La variante que reconoce el lector incluye la dirección con el prefijo `::ffff:`. La fila carece de usuario autenticado.

## Qué contrastar

Comprueba en el original el PID del proceso lanzado. Busca después la respuesta de `sshd` para la misma dirección. Si solo tienes el arranque, deja el resultado abierto.
