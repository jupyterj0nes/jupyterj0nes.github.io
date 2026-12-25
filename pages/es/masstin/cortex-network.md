---
layout: "masstin-source"
lang: "es"
ref: "ma-cortex-network"
permalink: "/es/artifacts/masstin/cortex-network/"
title: "Cortex XDR · Conexiones de red del agente"
description: "El lector decide el sentido con los puertos de servicio. Si el puerto local es el de servicio, sitúa al agente en el destino. En una conexión saliente el destino puede ser la dirección remota."
system: "Cortex XDR"
source_path: "xdr_data · NETWORK"
artifacts: ["xdr_network"]
action: "parse-cortex"
search_ids: "agent_hostname action_local_port action_remote_port action_local_ip action_remote_ip actor_primary_username"
image: "/assets/images/social/masstin.png"
related: [{"slug": "sysmon-3", "name": "Sysmon 3 · Proceso y conexión de red"}, {"slug": "cortex-eventlog", "name": "Cortex XDR · Eventos Windows del agente"}]
fields: "agent_hostname action_local_port action_remote_port action_local_ip action_remote_ip actor_primary_username"
---

El lector decide el sentido con los puertos de servicio. Si el puerto local es el de servicio, sitúa al agente en el destino. En una conexión saliente el destino puede ser la dirección remota.

## Qué contrastar

Revisa los dos puertos originales y la cobertura de agentes. Un mismo flujo puede verse desde ambos extremos. Comprueba el registro de inicio en el servidor antes de atribuir un acceso a la cuenta del proceso.

## Ejemplo con datos ficticios

FS01 registra el puerto local `445` y el remoto `51842` de `192.0.2.15`. En WS01 aparecen los mismos extremos invertidos en el mismo segundo. Contrasta las dos direcciones IP y el protocolo antes de contar el flujo. Para identificar el recurso compartido busca un 5140 en FS01.
