---
layout: "masstin-source"
lang: "es"
ref: "ma-cortex-eventlog"
permalink: "/es/artifacts/masstin/cortex-eventlog/"
title: "Cortex XDR · Eventos Windows del agente"
description: "El lector admite los campos del evento como objeto o como texto JSON. Requiere nombre del agente y datos del evento. Conserva el ID Windows y marca cortex_xdr_eventlog en log_filename."
system: "Cortex XDR"
source_path: "xdr_data · EVENT_LOG"
artifacts: ["4624", "4625", "4634", "4647", "4648", "4768", "4769", "4770", "4771", "4776", "4778", "4779", "5140", "5145", "1024"]
action: "parse-cortex"
search_ids: "action_evtlog_event_id action_evtlog_data_fields agent_hostname masstin_ms _time"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5145", "name": "5145 · Comprobación de acceso a un objeto SMB"}, {"slug": "cortex-forensics", "name": "Cortex Forensics · Copia del registro de eventos"}]
fields: "action_evtlog_event_id action_evtlog_data_fields agent_hostname masstin_ms _time"
---

El lector admite los campos del evento como objeto o como texto JSON. Requiere nombre del agente y datos del evento. Conserva el ID Windows y marca `cortex_xdr_eventlog` en `log_filename`.

## Qué contrastar

Verifica el conjunto de IDs consultados. Por ejemplo, `5145` figura en esta ruta y puede faltar en una recogida forense distinta. Compara eventos antes de sumar los resultados de ambos conjuntos.

## Ejemplo con datos ficticios

En el agente de FS01 ves un 4624 de tipo 3 y un 5145 con el mismo identificador de sesión. El primero sitúa el inicio de red. El segundo permite buscar la ruta que se comprobó. Para saber si se leyó el fichero hace falta una evidencia de esa operación.
