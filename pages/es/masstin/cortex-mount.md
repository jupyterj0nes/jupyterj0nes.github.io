---
layout: "masstin-source"
lang: "es"
ref: "ma-cortex-mount"
permalink: "/es/artifacts/masstin/cortex-mount/"
title: "Cortex Forensics · Recursos en MountPoints2"
description: "En la recogida de Registro, host_name identifica al cliente que conserva la subclave. La ruta con dos almohadillas identifica servidor y recurso. El lector coloca el servidor al final de la conexión."
system: "Cortex XDR"
source_path: "forensics_registry · MountPoints2"
artifacts: ["MountPoints2"]
action: "parse-cortex"
search_ids: "forensics_registry path host_name key_last_modified user"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mountpoints", "name": "MountPoints2 · Recursos de red en el perfil"}, {"slug": "security-5140", "name": "5140 · Acceso a un recurso compartido"}]
fields: "forensics_registry path host_name key_last_modified user"
---

En la recogida de Registro, `host_name` identifica al cliente que conserva la subclave. La ruta con dos almohadillas identifica servidor y recurso. El lector coloca el servidor al final de la conexión.

## Qué contrastar

Comprueba qué cuenta corresponde al perfil y conserva `key_last_modified` como fecha de la clave. Para atribuir una operación al servidor busca un registro de ese recurso en sus propios eventos.

## Ejemplo con datos ficticios

La fila combina `host_name=WS01`, `user=ana` y una ruta terminada en `##FS01#Docs`. Empieza por el perfil de ana en WS01. Después consulta en FS01 los eventos de acceso al recurso Docs. Así mantienes separados el equipo que guarda la clave y el que sirve los ficheros.
