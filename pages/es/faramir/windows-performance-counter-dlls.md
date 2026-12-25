---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-performance-counter-dlls"
permalink: "/es/artifacts/faramir/windows-performance-counter-dlls/"
title: "Bibliotecas de contadores de rendimiento"
description: "Relaciona la subclave Performance con su servicio padre. La biblioteca de los contadores puede ser distinta del binario que presta el servicio."
system: "Windows"
source_path: "Services\\Performance · Library / Open / Collect / Close"
technique: "performance_counter_dll"
action: "get-performance-counter-dlls"
artifacts: ["windows:persistence:performance_counter_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L175"
external: "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
reference: "Microsoft · Service Control Manager"
related: [{"name": "DLL de un servicio", "slug": "windows-service-dlls"}, {"name": "Servicios de Windows e ImagePath", "slug": "windows-services"}, {"name": "Recuperación tras el fallo de un servicio", "slug": "windows-service-failure-command"}]
image: "/assets/images/social/faramir.png"
---

Relaciona la subclave Performance con su servicio padre. La biblioteca de los contadores puede ser distinta del binario que presta el servicio.

## Qué contrastar

Revisa los componentes de monitorización instalados y los registros de Perflib para esa biblioteca.
