---
layout: "masstin-source"
lang: "es"
ref: "ma-mac-json"
permalink: "/es/artifacts/masstin/mac-json/"
title: "macOS · Exportación JSON de log show"
description: "El lector distingue una matriz JSON de una secuencia de documentos por línea. En la muestra la ruta del proceso identifica sshd y el texto anuncia la desconexión de ana. La hora se conserva en UTC."
system: "macOS"
source_path: "log show · .json / .ndjson"
artifacts: ["MAC-SSHD", "MAC-SCREENSHARE"]
action: "parse-mac"
search_ids: "timestamp processImagePath processID eventMessage ndjson LOGOFF MAC-SSHD-OK MAC-SSHD-FAIL MAC-SSHD-DENY MAC-SSHD-LOGOFF MAC-SSHD-PREAUTH MAC-SCREENSHARE-OK MAC-SCREENSHARE-FAIL MAC-SCREENSHARE-CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-ssh", "name": "macOS · Acceso remoto por SSH"}, {"slug": "mac-archive", "name": "macOS · El paquete .logarchive"}]
fields: "timestamp processImagePath processID eventMessage ndjson"
---

El lector distingue una matriz JSON de una secuencia de documentos por línea. En la muestra la ruta del proceso identifica `sshd` y el texto anuncia la desconexión de ana. La hora se conserva en UTC.

## Qué contrastar

Busca el inicio anterior de la misma cuenta y dirección. Si solo se exportaron mensajes de cierre, no podrás reconstruir la duración desde ese fichero.
