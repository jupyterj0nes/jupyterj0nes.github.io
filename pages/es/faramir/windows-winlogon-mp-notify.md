---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-winlogon-mp-notify"
permalink: "/es/artifacts/faramir/windows-winlogon-mp-notify/"
title: "MPNotify en Winlogon"
description: "El nombre de la entrada no identifica al proveedor de red. Conserva el destino completo y comprueba su ubicación en la imagen original."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Winlogon · mpnotify"
technique: "mpnotify"
action: "get-winlogon-mp-notify"
artifacts: ["windows:persistence:mpnotify"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1344"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Valores heredados de Explorer", "slug": "windows-explorer-load"}, {"name": "Winlogon y Userinit", "slug": "windows-winlogon-userinit"}, {"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}, {"name": "Script de inicio de sesión del usuario", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

El nombre de la entrada no identifica al proveedor de red. Conserva el destino completo y comprueba su ubicación en la imagen original.

## Qué contrastar

Revisa el orden de proveedores y el software de acceso de red instalado en esa versión de Windows.
