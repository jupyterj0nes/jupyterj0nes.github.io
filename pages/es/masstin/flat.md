---
layout: "masstin-source"
lang: "es"
ref: "ma-flat"
permalink: "/es/artifacts/masstin/flat/"
title: "NXLog y JSON plano · Hora local y hora de recepción"
description: "En el ejemplo el evento ocurrió a las 10:30 locales. Las dos horas de recepción permiten estimar un desplazamiento de dos horas. El resultado es 08:30 UTC, dos segundos antes de la recepción."
system: "JSON"
source_path: "NXLog · SecurityEvent · JSON"
artifacts: ["EventID"]
action: "parser-elastic"
search_ids: "EventID Channel Hostname Computer EventTime EventReceivedTime @timestamp SecurityEvent Sentinel SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "winlogbeat", "name": "Winlogbeat · Equipo que generó el evento"}, {"slug": "mordor", "name": "OTRF Security Datasets · JSON de Mordor"}]
fields: "EventID Channel Hostname Computer EventTime EventReceivedTime @timestamp SecurityEvent Sentinel"
---

En el ejemplo el evento ocurrió a las 10:30 locales. Las dos horas de recepción permiten estimar un desplazamiento de dos horas. El resultado es 08:30 UTC, dos segundos antes de la recepción.

## Qué contrastar

Verifica que ambas horas de recepción corresponden al mismo documento. Si faltan la zona y la referencia de recepción, el lector puede tratar una hora local como UTC y advertirlo al finalizar.
