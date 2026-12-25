---
layout: "masstin-source"
lang: "es"
ref: "ma-mac-archive"
permalink: "/es/artifacts/masstin/mac-archive/"
title: "macOS · El paquete .logarchive"
description: "El lector abre el paquete de Unified Log y busca mensajes de SSH y de pantalla compartida. El nombre del paquete ayuda a identificar al Mac de destino, así que renombrarlo por el número de caso puede cambiar la etiqueta del equipo."
system: "macOS"
source_path: "*.logarchive · tracev3"
artifacts: ["MAC-SSHD", "MAC-SCREENSHARE"]
action: "parse-mac"
search_ids: "tracev3 timesync uuidtext logarchive MAC-SSHD-OK MAC-SSHD-FAIL MAC-SSHD-DENY MAC-SSHD-LOGOFF MAC-SSHD-PREAUTH MAC-SCREENSHARE-OK MAC-SCREENSHARE-FAIL MAC-SCREENSHARE-CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-json", "name": "macOS · Exportación JSON de log show"}, {"slug": "mac-screen", "name": "macOS · Autenticación de Compartir Pantalla"}]
fields: "tracev3 timesync uuidtext logarchive"
---

El lector abre el paquete de Unified Log y busca mensajes de SSH y de pantalla compartida. El nombre del paquete ayuda a identificar al Mac de destino, así que renombrarlo por el número de caso puede cambiar la etiqueta del equipo.

## Qué contrastar

Conserva el paquete completo y su nombre de adquisición. Si solo tienes una exportación, documenta el intervalo, los procesos y el nivel de mensajes que se seleccionaron al generarla.

## Ejemplo con datos ficticios

Recibes `MAC01.logarchive` y una exportación JSON limitada a `sshd`. En el paquete también hay mensajes de `screensharingd`. Esa diferencia es coherente con el filtro. Compara primero los registros de SSH del mismo intervalo para comprobar que ambas copias se solapan.
