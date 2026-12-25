---
layout: "masstin-source"
lang: "es"
ref: "ma-dump"
permalink: "/es/artifacts/masstin/dump/"
title: "evtx_dump · El evento dentro de Event"
description: "El documento de ejemplo conserva el envoltorio Event y la hora en los atributos de TimeCreated. El lector normaliza los valores antes de elegir la función del canal Security."
system: "JSON"
source_path: "evtx_dump · Event.System"
artifacts: ["EventID"]
action: "parser-elastic"
search_ids: "Event.System Event.EventData TimeCreated #attributes SystemTime SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "veloci", "name": "Velociraptor · Eventos Windows en JSON"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "Event.System Event.EventData TimeCreated #attributes SystemTime"
---

El documento de ejemplo conserva el envoltorio Event y la hora en los atributos de `TimeCreated`. El lector normaliza los valores antes de elegir la función del canal Security.

## Qué contrastar

Comprueba Computer y `SystemTime` contra un registro conocido. Al revisar exportaciones parciales, conserva también los objetos UserData que contienen datos de Terminal Services.
