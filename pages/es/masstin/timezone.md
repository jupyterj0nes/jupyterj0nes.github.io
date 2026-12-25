---
layout: "masstin-source"
lang: "es"
ref: "ma-timezone"
permalink: "/es/artifacts/masstin/timezone/"
title: "Zona horaria del equipo y marcas de syslog"
description: "Una línea clásica de syslog puede llegar sin año ni desplazamiento UTC. Las rotaciones ayudan con el año. El lector de zona busca la configuración que acompañaba al sistema recogido."
system: "Linux"
source_path: "/etc/localtime · /etc/timezone · /etc/sysconfig/clock · timedatectl"
artifacts: ["UTC"]
action: "parse-linux"
search_ids: "TZif localtime timezone timedatectl RFC3164"
image: "/assets/images/social/masstin.png"
related: [{"slug": "dpkg", "name": "dpkg.log · De diciembre a enero en auth.log"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}]
fields: "TZif localtime timezone timedatectl RFC3164"
---

Una línea clásica de syslog puede llegar sin año ni desplazamiento UTC. Las rotaciones ayudan con el año. El lector de zona busca la configuración que acompañaba al sistema recogido.

## Qué contrastar

Contrasta la hora convertida con un registro de audit que use época Unix. Si falta la zona, anota la incertidumbre antes de atribuir una diferencia de una hora a un segundo acceso.

## Ejemplo con datos ficticios

Con un desfase confirmado de UTC+02:00, `Apr 15 10:30:00` corresponde a las 08:30 UTC del mismo día. Si audit ya muestra las 08:30 UTC, las dos marcas encajan. Aplicar de nuevo el desfase a audit separaría artificialmente los registros.
