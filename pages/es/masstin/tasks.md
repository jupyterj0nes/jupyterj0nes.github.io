---
layout: "masstin-source"
lang: "es"
ref: "ma-tasks"
permalink: "/es/artifacts/masstin/tasks/"
title: "Tareas programadas · Autor de la definición XML"
description: "Con un autor WS01\\ana, el lector propone WS01 como origen y ana como cuenta. El prefijo también podría ser un dominio. Date procede del XML de registro de la tarea y puede no tener zona horaria."
system: "Windows"
source_path: "Windows\\System32\\Tasks\\* · XML"
artifacts: ["SCHTASK"]
action: "parse-windows"
search_ids: "RegistrationInfo Author Date Command"
image: "/assets/images/social/masstin.png"
related: [{"slug": "system", "name": "SYSTEM · Nombre de equipo y concesión DHCP"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "RegistrationInfo Author Date Command"
---

Con un autor `WS01\ana`, el lector propone WS01 como origen y ana como cuenta. El prefijo también podría ser un dominio. `Date` procede del XML de registro de la tarea y puede no tener zona horaria.

## Qué contrastar

Comprueba el nombre contra el inventario de equipos y el registro de Task Scheduler. Separa autor, principal de ejecución y acciones observadas. Ni `Author` ni `Command` acreditan que la tarea llegara a ejecutarse.

## Ejemplo con datos ficticios

El XML de FS01 indica `Author=LAB\ana`. El inventario identifica LAB como dominio y la tarea tiene una cuenta de servicio como principal. Si el grafo dibuja una línea de LAB a FS01, deja el origen pendiente de confirmar. Busca un registro de sesión que identifique al equipo cliente.
