---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-explorer-load"
permalink: "/es/artifacts/faramir/windows-explorer-load/"
title: "Valores heredados de Explorer"
description: "El nombre Run aparece en varias ramas. En esta ficha importa la ruta que termina en Windows y el valor que figura debajo."
system: "Windows"
source_path: "NTUSER.DAT · Windows NT\\CurrentVersion\\Windows · Load / Run"
technique: "explorer_load_property"
action: "get-explorer-load"
artifacts: ["windows:persistence:explorer_load_property"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1329"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Winlogon y Userinit", "slug": "windows-winlogon-userinit"}, {"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}, {"name": "MPNotify en Winlogon", "slug": "windows-winlogon-mp-notify"}, {"name": "Script de inicio de sesión del usuario", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

El nombre Run aparece en varias ramas. En esta ficha importa la ruta que termina en Windows y el valor que figura debajo.

## Qué contrastar

Anota el usuario del hive y compara las rutas con las aplicaciones de su siguiente sesión interactiva.
