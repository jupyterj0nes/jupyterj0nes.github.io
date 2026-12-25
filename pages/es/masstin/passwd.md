---
layout: "masstin-source"
lang: "es"
ref: "ma-passwd"
permalink: "/es/artifacts/masstin/passwd/"
title: "passwd · Resolver una cuenta a partir del UID"
description: "Masstin lee el nombre y el UID de las entradas locales para dar sentido a lastlog y audit. Si falta la correspondencia, puedes encontrar un valor como uid:1001 en la columna de cuenta."
system: "Linux"
source_path: "/etc/passwd"
artifacts: ["UID"]
action: "parse-linux"
search_ids: "UID passwd acct auid lastlog"
image: "/assets/images/social/masstin.png"
related: [{"slug": "lastlog", "name": "lastlog · Último acceso de cada UID"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}]
fields: "UID passwd acct auid lastlog"
---

Masstin lee el nombre y el `UID` de las entradas locales para dar sentido a `lastlog` y audit. Si falta la correspondencia, puedes encontrar un valor como `uid:1001` en la columna de cuenta.

## Qué contrastar

Usa el fichero del equipo y de la época investigados. Una cuenta borrada, un `UID` reutilizado o un directorio externo pueden invalidar una asociación tomada del sistema actual.

## Ejemplo con datos ficticios

En una copia de abril figura `ana:x:1001:1001::/home/ana:/bin/bash`. La de junio asigna 1001 a luis. Si investigas una entrada de abril en lastlog, conserva el UID y la copia que sustenta la asociación con ana. Anota por separado cuándo cambió la cuenta, si puedes determinarlo.
