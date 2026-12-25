---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-office-addins"
permalink: "/es/artifacts/faramir/windows-office-addins/"
title: "Complementos de Office"
description: "Dos complementos con el mismo título pueden pertenecer a aplicaciones de Office distintas. Anota el programa y el identificador del complemento."
system: "Windows"
source_path: "Microsoft\\Office · Addins · LoadBehavior"
technique: "office_add-in"
action: "get-office-addins"
artifacts: ["windows:persistence:office_add-in"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L490"
external: "https://learn.microsoft.com/en-us/visualstudio/vsto/registry-entries-for-vsto-add-ins"
reference: "Microsoft · VSTO add-ins"
related: [{"name": "Entrada de pruebas de Office", "slug": "windows-office-test"}, {"name": "Páginas y configuración de Outlook", "slug": "windows-outlook-persistence"}]
image: "/assets/images/social/faramir.png"
---

Dos complementos con el mismo título pueden pertenecer a aplicaciones de Office distintas. Anota el programa y el identificador del complemento.

## Qué contrastar

Contrasta LoadBehavior con el estado de elementos deshabilitados y las cargas del proceso de Office correspondiente.
