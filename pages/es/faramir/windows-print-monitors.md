---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-print-monitors"
permalink: "/es/artifacts/faramir/windows-print-monitors/"
title: "Monitores de impresión"
description: "Un fabricante puede distribuir el mismo monitor con varios modelos de impresora. Agrupa por biblioteca y versión, además del nombre del monitor."
system: "Windows"
source_path: "SYSTEM · Control\\Print\\Monitors · Driver"
technique: "print_monitor_dll"
action: "get-print-monitors"
artifacts: ["windows:persistence:print_monitor_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1881"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Procesadores de impresión", "slug": "windows-print-processors"}]
image: "/assets/images/social/faramir.png"
---

Un fabricante puede distribuir el mismo monitor con varios modelos de impresora. Agrupa por biblioteca y versión, además del nombre del monitor.

## Qué contrastar

Contrasta la instalación del controlador con los registros de PrintService y las cargas del servicio de impresión.
