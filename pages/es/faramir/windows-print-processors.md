---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-print-processors"
permalink: "/es/artifacts/faramir/windows-print-processors/"
title: "Procesadores de impresión"
description: "La ruta incluye el entorno de impresión. Un servidor puede conservar configuraciones para varias arquitecturas y controladores retirados."
system: "Windows"
source_path: "Control\\Print\\Environments · Print Processors · Driver"
technique: "print_processor_dll"
action: "get-print-processors"
artifacts: ["windows:persistence:print_processor_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L76"
external: "https://learn.microsoft.com/en-us/windows-hardware/drivers/print/introduction-to-print-processors"
reference: "Microsoft · Print processors"
related: [{"name": "Monitores de impresión", "slug": "windows-print-monitors"}]
image: "/assets/images/social/faramir.png"
---

La ruta incluye el entorno de impresión. Un servidor puede conservar configuraciones para varias arquitecturas y controladores retirados.

## Qué contrastar

Relaciona la DLL con el paquete del controlador y las colas que usaban ese procesador en la fecha investigada.
