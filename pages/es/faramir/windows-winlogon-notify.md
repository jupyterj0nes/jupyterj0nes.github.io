---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-winlogon-notify"
permalink: "/es/artifacts/faramir/windows-winlogon-notify/"
title: "Notificaciones de Winlogon"
description: "En una imagen actualizada desde un sistema antiguo pueden quedar paquetes de notificación heredados. La versión de Windows condiciona su interpretación."
system: "Windows"
source_path: "Winlogon\\Notify · DllName"
technique: "winlogon_notify_dll"
action: "get-winlogon-notify"
artifacts: ["windows:persistence:winlogon_notify_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L132"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/winlogon-notification-packages"
reference: "Microsoft · Winlogon notifications"
related: [{"name": "Valores heredados de Explorer", "slug": "windows-explorer-load"}, {"name": "Winlogon y Userinit", "slug": "windows-winlogon-userinit"}, {"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}, {"name": "MPNotify en Winlogon", "slug": "windows-winlogon-mp-notify"}]
image: "/assets/images/social/faramir.png"
---

En una imagen actualizada desde un sistema antiguo pueden quedar paquetes de notificación heredados. La versión de Windows condiciona su interpretación.

## Qué contrastar

Fecha la migración si es posible y busca evidencia independiente de que la DLL llegó a cargarse.
