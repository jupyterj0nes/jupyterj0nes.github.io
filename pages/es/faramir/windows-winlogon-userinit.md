---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-winlogon-userinit"
permalink: "/es/artifacts/faramir/windows-winlogon-userinit/"
title: "Winlogon y Userinit"
description: "Una coma final en Userinit puede formar parte del valor habitual. Cuenta los nombres de programa que realmente contiene antes de señalar una segunda entrada."
system: "Windows"
source_path: "Winlogon · Userinit"
technique: "winlogon_userinit_property"
action: "get-winlogon-userinit"
artifacts: ["windows:persistence:winlogon_userinit_property"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1334"
external: "https://learn.microsoft.com/en-us/troubleshoot/windows-server/user-profiles-and-logon/cannot-log-on-windows"
reference: "Microsoft · Winlogon"
related: [{"name": "Valores heredados de Explorer", "slug": "windows-explorer-load"}, {"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}, {"name": "MPNotify en Winlogon", "slug": "windows-winlogon-mp-notify"}, {"name": "Script de inicio de sesión del usuario", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

Una coma final en Userinit puede formar parte del valor habitual. Cuenta los nombres de programa que realmente contiene antes de señalar una segunda entrada.

## Qué contrastar

Contrasta cada ruta con la instalación de Windows de ese volumen y con los procesos al abrir sesión.
