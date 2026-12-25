---
layout: "masstin-source"
lang: "es"
ref: "ma-grouppolicy-5308"
permalink: "/es/artifacts/masstin/grouppolicy-5308/"
title: "Group Policy 5308 · Nombre e IP del controlador"
description: "WS01 comunicó que encontró DC01.lab.example en 192.0.2.10. El dato describe al controlador que encontró WS01. Asignar la dirección al equipo que escribe el registro invertiría la relación."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-GroupPolicy%4Operational.evtx"
artifacts: ["5308"]
action: "parse-windows"
search_ids: "DCName DCIPAddress Computer Microsoft-Windows-GroupPolicy/Operational EVTX"
image: "/assets/images/social/masstin.png"
related: [{"slug": "system", "name": "SYSTEM · Nombre de equipo y concesión DHCP"}, {"slug": "security-4768", "name": "4768 · Petición de TGT a Kerberos"}]
fields: "DCName DCIPAddress Computer"
---

WS01 comunicó que encontró DC01.lab.example en 192.0.2.10. El dato describe al controlador que encontró WS01. Asignar la dirección al equipo que escribe el registro invertiría la relación.

## Qué contrastar

Abre `hosts` en el fichero `.masstin` junto al CSV. Busca `kind` igual a `locator` y revisa el intervalo. Un CSV sin filas de sesión puede ir acompañado de una asociación de nombre e IP válida.
