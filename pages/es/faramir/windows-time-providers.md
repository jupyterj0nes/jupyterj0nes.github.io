---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-time-providers"
permalink: "/es/artifacts/faramir/windows-time-providers/"
title: "Proveedores de hora"
description: "Una máquina virtual y un servidor físico pueden tener proveedores distintos. Identifica el hipervisor antes de interpretar una diferencia."
system: "Windows"
source_path: "Services\\W32Time\\TimeProviders · DllName"
technique: "time_provider_dll"
action: "get-time-providers"
artifacts: ["windows:persistence:time_provider_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1910"
external: "https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings"
reference: "Microsoft · Windows Time service"
related: [{"name": "Servicios de Windows e ImagePath", "slug": "windows-services"}]
image: "/assets/images/social/faramir.png"
---

Una máquina virtual y un servidor físico pueden tener proveedores distintos. Identifica el hipervisor antes de interpretar una diferencia.

## Qué contrastar

Consulta el estado del proveedor y los registros de sincronización. Anota cualquier desfase que afecte a la cronología.
