---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-service-failure-command"
permalink: "/es/artifacts/faramir/windows-service-failure-command/"
title: "Recuperación tras el fallo de un servicio"
description: "El servicio puede apuntar a un ejecutable conocido y tener una acción de recuperación diferente. Conserva ambas rutas."
system: "Windows"
source_path: "Services · FailureCommand / FailureActions"
technique: "service_failure_command"
action: "get-service-failure-command"
artifacts: ["windows:persistence:service_failure_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L596"
external: "https://learn.microsoft.com/en-us/windows/win32/api/winsvc/ns-winsvc-service_failure_actionsw"
reference: "Microsoft · Service failure actions"
related: [{"name": "DLL de un servicio", "slug": "windows-service-dlls"}, {"name": "Servicios de Windows e ImagePath", "slug": "windows-services"}, {"name": "Bibliotecas de contadores de rendimiento", "slug": "windows-performance-counter-dlls"}]
image: "/assets/images/social/faramir.png"
---

El servicio puede apuntar a un ejecutable conocido y tener una acción de recuperación diferente. Conserva ambas rutas.

## Qué contrastar

Revisa la secuencia de acciones configurada y los fallos registrados por Service Control Manager antes de atribuir el arranque de otro programa.
