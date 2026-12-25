---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-wmi-subscriptions"
permalink: "/es/artifacts/faramir/windows-wmi-subscriptions/"
title: "Suscripciones permanentes de WMI"
description: "Un consumidor aislado deja pendiente la pregunta principal. Comprueba si hay un filtro y un vínculo que conecte ambos objetos en la misma versión del repositorio."
system: "Windows"
source_path: "wbem\\Repository\\OBJECTS.DATA · root\\subscription"
technique: "wmi_event_subscription"
action: "get-wmi-subscriptions"
artifacts: ["windows:persistence:wmi_event_subscription"]
search_ids: "WMI-Activity 5861 Sysmon 19 20 21"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/wmi.rs#L534"
external: "https://learn.microsoft.com/en-us/windows/win32/wmisdk/receiving-events-at-all-times"
reference: "Microsoft · WMI"
related: [{"name": "Tareas programadas en TaskCache y XML", "slug": "windows-scheduled-tasks"}, {"name": "Trabajos y notificaciones de BITS", "slug": "windows-bits-jobs"}]
image: "/assets/images/social/faramir.png"
execution: "windows-wmi-execution"
---

Un consumidor aislado deja pendiente la pregunta principal. Comprueba si hay un filtro y un vínculo que conecte ambos objetos en la misma versión del repositorio.

## Qué contrastar

Sysmon 19, 20 y 21 ayudan a reconstruir el registro de los objetos. Para hablar de ejecución busca actividad posterior del consumidor.
