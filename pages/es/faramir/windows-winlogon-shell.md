---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-winlogon-shell"
permalink: "/es/artifacts/faramir/windows-winlogon-shell/"
title: "El shell de Winlogon"
description: "En un quiosco es habitual encontrar un shell propio. Compara el valor con la política asignada a ese dispositivo y con otros del mismo modelo."
system: "Windows"
source_path: "Winlogon · Shell"
technique: "winlogon_shell_property"
action: "get-winlogon-shell"
artifacts: ["windows:persistence:winlogon_shell_property"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1339"
external: "https://learn.microsoft.com/en-us/troubleshoot/windows-server/user-profiles-and-logon/cannot-log-on-windows"
reference: "Microsoft · Winlogon"
related: [{"name": "Valores heredados de Explorer", "slug": "windows-explorer-load"}, {"name": "Winlogon y Userinit", "slug": "windows-winlogon-userinit"}, {"name": "MPNotify en Winlogon", "slug": "windows-winlogon-mp-notify"}, {"name": "Script de inicio de sesión del usuario", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

En un quiosco es habitual encontrar un shell propio. Compara el valor con la política asignada a ese dispositivo y con otros del mismo modelo.

## Qué contrastar

La imagen de proceso que aparece en la sesión permite comprobar qué shell llegó a arrancar.
