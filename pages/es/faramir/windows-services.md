---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-services"
permalink: "/es/artifacts/faramir/windows-services/"
title: "Servicios de Windows e ImagePath"
description: "Anota el nombre interno del servicio. El nombre visible puede cambiar de idioma y el ejecutable puede ser compartido."
system: "Windows"
source_path: "SYSTEM · ControlSet · Services · ImagePath"
technique: "windows_service"
action: "get-windows-services"
artifacts: ["windows:persistence:windows_service"]
search_ids: "Service Control Manager 7045 4697"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1585"
external: "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
reference: "Microsoft · Service Control Manager"
related: [{"name": "DLL de un servicio", "slug": "windows-service-dlls"}, {"name": "Recuperación tras el fallo de un servicio", "slug": "windows-service-failure-command"}, {"name": "Bibliotecas de contadores de rendimiento", "slug": "windows-performance-counter-dlls"}, {"name": "Proveedores de hora", "slug": "windows-time-providers"}]
image: "/assets/images/social/faramir.png"
clip: "s404-services"
execution: "windows-services-execution"
example: "faramir-public-evidence"
---

Anota el nombre interno del servicio. El nombre visible puede cambiar de idioma y el ejecutable puede ser compartido.

## Qué contrastar

Comprueba el ControlSet activo. Los eventos 7045 o 4697 documentan instalación. Contrasta un cambio de estado con la imagen realmente creada.
