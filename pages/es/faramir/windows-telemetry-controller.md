---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-telemetry-controller"
permalink: "/es/artifacts/faramir/windows-telemetry-controller/"
title: "Controlador de telemetría"
description: "Guarda el nombre de la subclave junto con la línea completa. El nombre del controlador puede parecerse al de otros componentes de compatibilidad."
system: "Windows"
source_path: "AppCompatFlags\\TelemetryController · Command"
technique: "telemetry_controller_command"
action: "get-telemetry-controller"
artifacts: ["windows:persistence:telemetry_controller_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L105"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Bases de compatibilidad SDB", "slug": "windows-application-shims"}]
image: "/assets/images/social/faramir.png"
---

Guarda el nombre de la subclave junto con la línea completa. El nombre del controlador puede parecerse al de otros componentes de compatibilidad.

## Qué contrastar

Contrasta la configuración con la misma compilación de Windows y busca registros de la tarea de evaluación correspondiente.
