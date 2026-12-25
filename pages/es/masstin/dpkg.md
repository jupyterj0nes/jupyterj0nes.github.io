---
layout: "masstin-source"
lang: "es"
ref: "ma-dpkg"
permalink: "/es/artifacts/masstin/dpkg/"
title: "dpkg.log · De diciembre a enero en auth.log"
description: "¿A qué año pertenece un inicio de sesión del 2 de enero si auth.log solo indica el día y el mes? Una fecha de dpkg.log puede orientar la reconstrucción."
system: "Linux"
source_path: "/var/log/dpkg.log · /var/log/dpkg.log.1"
artifacts: ["RFC3164"]
action: "parse-linux"
search_ids: "dpkg.log auth.log logrotate timestamp mtime SSH_SUCCESS"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}, {"slug": "timezone", "name": "Zona horaria del equipo y marcas de syslog"}]
fields: "dpkg.log auth.log mtime wtmp RFC3164"
---

El fichero `auth.log` de LN01 contiene un acceso del 31 de diciembre y otro del 2 de enero. Al copiarlo se perdió la fecha de modificación original. En la misma carpeta quedó una línea de `dpkg.log` con el año completo.

~~~text
2023-12-20 04:32:20 startup archives unpack
~~~

Masstin busca primero una fecha de rotación en el nombre del log. En esta muestra falta y la última escritura supera en más de 366 días la última fecha conocida del equipo. En ese caso el lector toma como límite esa fecha más 31 días. El 2 de enero encaja en 2024 y el acceso de diciembre queda en 2023.

## Qué contrastar

Comprueba si hay registros posteriores en `wtmp` o en `dpkg.log.1`. El año es una estimación. Una máquina puede pasar meses sin instalar paquetes. La línea de dpkg ayuda a fechar los dos accesos SSH y por sí sola no genera una sesión.

Mantén juntos los dos ficheros de la muestra. El comando apunta a `auth.log` y el lector busca `dpkg.log` en el mismo directorio.
