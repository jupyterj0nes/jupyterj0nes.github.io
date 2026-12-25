---
layout: "masstin-source"
lang: "es"
ref: "ma-veloci"
permalink: "/es/artifacts/masstin/veloci/"
title: "Velociraptor · Eventos Windows en JSON"
description: "Aquí System está en la raíz y EventID es un objeto con Value. La hora de prueba está en segundos desde la época Unix. Masstin reconstruye el mismo 4624 que en la muestra de evtx_dump."
system: "JSON"
source_path: "Velociraptor · System.EventID.Value"
artifacts: ["EventID.Value"]
action: "parser-elastic"
search_ids: "System.EventID.Value System.Channel System.Computer EventData SystemTime SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "dump", "name": "evtx_dump · El evento dentro de Event"}, {"slug": "winlogbeat", "name": "Winlogbeat · Equipo que generó el evento"}]
fields: "System.EventID.Value System.Channel System.Computer EventData SystemTime"
---

Aquí System está en la raíz y EventID es un objeto con Value. La hora de prueba está en segundos desde la época Unix. Masstin reconstruye el mismo 4624 que en la muestra de evtx_dump.

## Qué contrastar

Compara el instante UTC y el `logon_id` de las dos muestras. Si el colector añade metadatos de adquisición, conserva su hora aparte de la del registro Windows.
