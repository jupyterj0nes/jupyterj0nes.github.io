---
layout: "masstin-source"
lang: "es"
ref: "ma-system"
permalink: "/es/artifacts/masstin/system/"
title: "SYSTEM · Nombre de equipo y concesión DHCP"
description: "El lector localiza el ControlSet activo y lee las interfaces. Para DHCP guarda la dirección y los límites de la concesión disponibles. Con IP estática puede faltar el periodo de validez."
system: "Windows"
source_path: "Windows\\System32\\config\\SYSTEM · ControlSet00x\\Services\\Tcpip\\Parameters\\Interfaces"
artifacts: ["hosts.own"]
action: "parse-windows"
search_ids: "Select\\Current Hostname EnableDHCP DhcpIPAddress IPAddress LeaseObtainedTime LeaseTerminatesTime"
image: "/assets/images/social/masstin.png"
related: [{"slug": "grouppolicy-5308", "name": "Group Policy 5308 · Nombre e IP del controlador"}, {"slug": "security-4776", "name": "4776 · Validación de credenciales NTLM"}]
fields: "Select\\Current Hostname EnableDHCP DhcpIPAddress IPAddress LeaseObtainedTime LeaseTerminatesTime"
---

El lector localiza el ControlSet activo y lee las interfaces. Para DHCP guarda la dirección y los límites de la concesión disponibles. Con IP estática puede faltar el periodo de validez.

## Qué contrastar

Compara la hora del caso con el intervalo de cada interfaz en `hosts` del fichero `.masstin`. Si una máquina tiene dos tarjetas, conserva ambas asociaciones. Una concesión posterior no identifica al dueño anterior de la IP.

## Ejemplo con datos ficticios

El 12 de abril WS01 recibió `192.0.2.15` de 08:00 a 16:00 UTC. FS01 registró conexiones desde esa IP a las 11:00 y a las 18:30. La concesión es compatible con la primera. Para atribuir la segunda hace falta revisar si hubo una renovación o un cambio de equipo.
