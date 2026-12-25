---
layout: "masstin-source"
lang: "es"
ref: "ma-cortex-forensics"
permalink: "/es/artifacts/masstin/cortex-forensics/"
title: "Cortex Forensics · Copia del registro de eventos"
description: "Los eventos dependen de la recogida forense disponible. El campo source distingue los canales de Security, RDP, SMB y administración remota. La salida usa cortex_evtx_forensics como procedencia."
system: "Cortex XDR"
source_path: "forensics_event_log"
artifacts: ["4624", "4625", "4634", "4647", "4648", "4768", "4769", "4770", "4771", "4776", "4778", "4779", "5140", "31001", "30803", "30804", "30805", "30806", "30807", "30808", "1009", "551", "1024", "1102", "1149", "21", "22", "24", "25", "131", "140", "6", "5858"]
action: "parse-cortex"
search_ids: "forensics_event_log event_id source host_name"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cortex-eventlog", "name": "Cortex XDR · Eventos Windows del agente"}, {"slug": "rdpclient-1024", "name": "1024 · Destino solicitado por el cliente RDP"}]
fields: "forensics_event_log event_id source host_name"
---

Los eventos dependen de la recogida forense disponible. El campo source distingue los canales de Security, RDP, SMB y administración remota. La salida usa `cortex_evtx_forensics` como procedencia.

## Qué contrastar

Compara la cobertura temporal y los canales con los del agente. Si no encuentras una apertura, comprueba los límites de la recogida antes de tratar un cierre sin pareja como una sesión independiente.

## Ejemplo con datos ficticios

La recogida de FS01 empieza a las 09:00 UTC. Aparece un 4634 a las 09:12. En los datos del agente hay un 4624 de las 08:40. Comprueba el equipo, el arranque, la cuenta y el ID de sesión antes de unirlos. El comienzo quedaría fuera del intervalo recogido.
