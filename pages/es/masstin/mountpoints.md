---
layout: "masstin-source"
lang: "es"
ref: "ma-mountpoints"
permalink: "/es/artifacts/masstin/mountpoints/"
title: "MountPoints2 · Recursos de red en el perfil"
description: "Una subclave como ##FS01#Docs relaciona el perfil de usuario con el recurso. Masstin reconstruye la ruta UNC y toma la última escritura de la clave. Esa hora puede diferir de la primera visita."
system: "Windows"
source_path: "NTUSER.DAT\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\MountPoints2"
artifacts: ["MountPoints2"]
action: "parse-windows"
search_ids: "NTUSER.DAT MountPoints2 LastWrite UNC"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Acceso a un recurso compartido"}, {"slug": "cortex-mount", "name": "Cortex Forensics · Recursos en MountPoints2"}]
fields: "NTUSER.DAT MountPoints2 LastWrite UNC"
---

Una subclave como `##FS01#Docs` relaciona el perfil de usuario con el recurso. Masstin reconstruye la ruta `UNC` y toma la última escritura de la clave. Esa hora puede diferir de la primera visita.

## Qué contrastar

Verifica qué perfil contenía el hive. Conserva cualquier indicación de recuperación o reparación en `detail` y contrasta la ruta con 5140 en FS01 antes de fechar la conexión.

## Ejemplo con datos ficticios

El perfil de ana contiene `##FS01#Docs`. A las 10:17 UTC, FS01 registró un 5140 para `\\FS01\Docs` desde WS01. La clave cambió a las 10:20. En la cronología conserva las dos horas con su procedencia. El 5140 permite documentar un acceso anterior a la escritura de la clave.
