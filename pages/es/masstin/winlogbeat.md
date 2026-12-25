---
layout: "masstin-source"
lang: "es"
ref: "ma-winlogbeat"
permalink: "/es/artifacts/masstin/winlogbeat/"
title: "Winlogbeat · Equipo que generó el evento"
description: "En un colector, host.name puede nombrar al agente que envía el documento. Masstin prefiere winlog.computer_name para situar el 4624 en FS01 y solo usa el nombre alternativo cuando falta el primero."
system: "JSON"
source_path: "Winlogbeat / Elastic Agent · winlog.*"
artifacts: ["winlog.event_id"]
action: "parser-elastic"
search_ids: "winlog.channel winlog.computer_name winlog.event_id winlog.event_data winlog.user_data @timestamp SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}, {"slug": "dump", "name": "evtx_dump · El evento dentro de Event"}]
fields: "winlog.channel winlog.computer_name winlog.event_id winlog.event_data winlog.user_data @timestamp"
---

En un colector, `host.name` puede nombrar al agente que envía el documento. Masstin prefiere `winlog.computer_name` para situar el 4624 en FS01 y solo usa el nombre alternativo cuando falta el primero.

## Qué contrastar

Compara el canal con el EVTX y conserva el identificador de registro original. Si coinciden evento, máquina y hora, evita contar como independientes las copias del agente y del disco.
