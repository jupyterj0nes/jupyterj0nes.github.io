---
layout: "masstin-source"
lang: "es"
ref: "ma-hostname"
permalink: "/es/artifacts/masstin/hostname/"
title: "Nombre del servidor Linux en el triaje"
description: "El lector busca el nombre del equipo en la configuración recogida. En una carpeta de registros sueltos, el nombre de la carpeta puede acabar identificando al destino. Así ocurre en las muestras guardadas bajo LN01."
system: "Linux"
source_path: "/etc/hostname · /etc/sysconfig/network"
artifacts: ["dst_computer"]
action: "parse-linux"
search_ids: "hostname HOSTNAME dst_computer"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}, {"slug": "timezone", "name": "Zona horaria del equipo y marcas de syslog"}]
fields: "hostname HOSTNAME dst_computer"
---

El lector busca el nombre del equipo en la configuración recogida. En una carpeta de registros sueltos, el nombre de la carpeta puede acabar identificando al destino. Así ocurre en las muestras guardadas bajo LN01.

## Qué contrastar

Compara el valor de `dst_computer` con el inventario de adquisición. Si se mezclan dos máquinas bajo una carpeta genérica, vuelve a separar las fuentes antes de interpretar el grafo.

## Ejemplo con datos ficticios

En una recogida aparecen dos rutas, `LN01/var/log/auth.log` y `LN02/var/log/auth.log`. Ambas registran a ana a las 08:30 UTC. Antes de deduplicar, comprueba los nombres en cada `/etc/hostname`. Dos destinos distintos justifican investigar dos accesos.
