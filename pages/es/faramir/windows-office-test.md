---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-office-test"
permalink: "/es/artifacts/faramir/windows-office-test/"
title: "Entrada de pruebas de Office"
description: "Esta referencia está fuera del catálogo habitual de complementos. Guarda el ámbito de usuario o máquina y el dato del valor predeterminado."
system: "Windows"
source_path: "Microsoft\\Office test\\Special\\Perf"
technique: "office_test_dll"
action: "get-office-test"
artifacts: ["windows:persistence:office_test_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L233"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Complementos de Office", "slug": "windows-office-addins"}, {"name": "Páginas y configuración de Outlook", "slug": "windows-outlook-persistence"}]
image: "/assets/images/social/faramir.png"
---

Esta referencia está fuera del catálogo habitual de complementos. Guarda el ámbito de usuario o máquina y el dato del valor predeterminado.

## Qué contrastar

Comprueba si el equipo pertenece a un entorno de pruebas y si el archivo coincide con el paquete que consta en el inventario.
