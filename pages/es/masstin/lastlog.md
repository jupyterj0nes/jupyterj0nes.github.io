---
layout: "masstin-source"
lang: "es"
ref: "ma-lastlog"
permalink: "/es/artifacts/masstin/lastlog/"
title: "lastlog · Último acceso de cada UID"
description: "Cada posición pertenece a un UID. La muestra se entrega sin el fichero de cuentas y por eso la identidad se conserva como uid:1001. La posición contiene el último acceso registrado para esa cuenta."
system: "Linux"
source_path: "/var/log/lastlog"
artifacts: ["LASTLOG"]
action: "parse-linux"
search_ids: "UID ll_time ll_line ll_host passwd SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "passwd", "name": "passwd · Resolver una cuenta a partir del UID"}, {"slug": "wtmp", "name": "wtmp · Historial de sesiones y cierres"}]
fields: "UID ll_time ll_line ll_host passwd"
---

Cada posición pertenece a un `UID`. La muestra se entrega sin el fichero de cuentas y por eso la identidad se conserva como `uid:1001`. La posición contiene el último acceso registrado para esa cuenta.

## Qué contrastar

Conserva la estructura de fichero disperso y busca el `passwd` de la misma captura. Para conocer las sesiones anteriores del mismo `UID` hacen falta otras fuentes, como `wtmp` y sus rotaciones.
