---
layout: "masstin-source"
lang: "es"
ref: "ma-mordor"
permalink: "/es/artifacts/masstin/mordor/"
title: "OTRF Security Datasets · JSON de Mordor"
description: "Esta regla selecciona un subconjunto del JSON plano de los conjuntos de práctica. Conserva IDs Windows y trata por separado la conexión de Sysmon. Un ID numérico repetido requiere revisar el proveedor."
system: "YAML"
source_path: "rules/json/mordor.yaml"
artifacts: ["3", "4624", "4625", "4648", "4634", "4647", "5140"]
action: "parse-custom"
search_ids: "EventID Hostname @timestamp IpAddress TargetUserName CONNECT FAILED_LOGON LOGOFF SUCCESSFUL_LOGON json"
image: "/assets/images/social/masstin.png"
related: [{"slug": "flat", "name": "NXLog y JSON plano · Hora local y hora de recepción"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Proceso y conexión de red"}]
fields: "EventID Hostname @timestamp IpAddress TargetUserName"
---

Esta regla selecciona un subconjunto del JSON plano de los conjuntos de práctica. Conserva IDs Windows y trata por separado la conexión de Sysmon. Un ID numérico repetido requiere revisar el proveedor.

## Qué contrastar

Procesa una copia con el lector de JSON plano y compara campos, hora y dirección. Si los dos lectores reconocen el mismo documento, elige una salida para el recuento.
