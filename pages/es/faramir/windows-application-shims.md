---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-application-shims"
permalink: "/es/artifacts/faramir/windows-application-shims/"
title: "Bases de compatibilidad SDB"
description: "Una fila puede describir la base SDB y otra el ejecutable asociado. Conserva el identificador y la ruta para reconstruir la relación."
system: "Windows"
source_path: "AppCompatFlags\\InstalledSDB / Custom"
technique: "application_shim_database"
action: "get-application-shims"
artifacts: ["windows:persistence:application_shim_database"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L37"
external: "https://learn.microsoft.com/en-us/windows/deployment/planning/compatibility-fixes-for-windows-8-windows-7-and-windows-vista"
reference: "Microsoft · Application compatibility"
related: [{"name": "Controlador de telemetría", "slug": "windows-telemetry-controller"}]
image: "/assets/images/social/faramir.png"
---

Una fila puede describir la base SDB y otra el ejecutable asociado. Conserva el identificador y la ruta para reconstruir la relación.

## Qué contrastar

Contrasta el archivo con el despliegue de compatibilidad de la organización y fecha por separado el uso de la aplicación.
