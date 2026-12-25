---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-service-dlls"
permalink: "/es/artifacts/faramir/windows-service-dlls/"
title: "DLL de un servicio"
description: "Una fila con svchost.exe puede corresponder a servicios completamente distintos. Recupera el nombre del servicio de la ruta del Registro y conserva la DLL asociada."
system: "Windows"
source_path: "SYSTEM · Services · Parameters\\ServiceDll / ServiceDll"
technique: "servicedll_hijacking"
action: "get-service-dlls"
artifacts: ["windows:persistence:servicedll_hijacking"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1392"
external: "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
reference: "Microsoft · Service Control Manager"
related: [{"name": "Servicios de Windows e ImagePath", "slug": "windows-services"}, {"name": "Recuperación tras el fallo de un servicio", "slug": "windows-service-failure-command"}, {"name": "Bibliotecas de contadores de rendimiento", "slug": "windows-performance-counter-dlls"}, {"name": "Bibliotecas de Oracle en MSDTC", "slug": "windows-msdtc-libraries"}]
image: "/assets/images/social/faramir.png"
---

Una fila con svchost.exe puede corresponder a servicios completamente distintos. Recupera el nombre del servicio de la ruta del Registro y conserva la DLL asociada.

## Qué contrastar

En la captura de procesos identifica la instancia del host y busca la carga del módulo en ese PID y arranque.
