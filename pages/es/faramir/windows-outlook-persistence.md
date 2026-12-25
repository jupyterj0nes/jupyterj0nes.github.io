---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-outlook-persistence"
permalink: "/es/artifacts/faramir/windows-outlook-persistence/"
title: "Páginas y configuración de Outlook"
description: "Una fila puede contener una dirección web o una preferencia de seguridad. Distingue la carpeta, la versión y el perfil antes de agrupar resultados."
system: "Windows"
source_path: "Office\\Outlook · WebView / Today / Security"
technique: "outlook_home_page_or_macro"
action: "get-outlook-persistence"
artifacts: ["windows:persistence:outlook_home_page_or_macro"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L278"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Complementos de Office", "slug": "windows-office-addins"}, {"name": "Entrada de pruebas de Office", "slug": "windows-office-test"}]
image: "/assets/images/social/faramir.png"
---

Una fila puede contener una dirección web o una preferencia de seguridad. Distingue la carpeta, la versión y el perfil antes de agrupar resultados.

## Qué contrastar

Si el dato contiene una URL, usa los registros de acceso conservados. Evita abrir el destino durante la revisión.
