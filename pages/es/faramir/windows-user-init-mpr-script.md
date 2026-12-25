---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-user-init-mpr-script"
permalink: "/es/artifacts/faramir/windows-user-init-mpr-script/"
title: "Script de inicio de sesión del usuario"
description: "Resuelve las variables de entorno con los datos del perfil investigado. Una ruta de red puede apuntar a contenido que ya cambió en el servidor."
system: "Windows"
source_path: "HKCU\\Environment · UserInitMprLogonScript"
technique: "user_init_mpr_logon_script"
action: "get-user-init-mpr-script"
artifacts: ["windows:persistence:user_init_mpr_logon_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1617"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Valores heredados de Explorer", "slug": "windows-explorer-load"}, {"name": "Winlogon y Userinit", "slug": "windows-winlogon-userinit"}, {"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}, {"name": "MPNotify en Winlogon", "slug": "windows-winlogon-mp-notify"}]
image: "/assets/images/social/faramir.png"
---

Resuelve las variables de entorno con los datos del perfil investigado. Una ruta de red puede apuntar a contenido que ya cambió en el servidor.

## Qué contrastar

Recupera la versión del script que existía durante el inicio de sesión y compárala con los registros del servidor de archivos.
