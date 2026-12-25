---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-terminal-profile-start-on-user-login"
permalink: "/es/artifacts/faramir/windows-terminal-profile-start-on-user-login/"
title: "Windows Terminal al iniciar sesión"
description: "La opción de inicio pertenece a la configuración de Terminal de un usuario. El fichero también puede enumerar varios perfiles disponibles."
system: "Windows"
source_path: "Windows Terminal · settings.json · startOnUserLogin"
technique: "windows_terminal_startonuserlogin"
action: "get-terminal-profile-start-on-user-login"
artifacts: ["windows:persistence:windows_terminal_startonuserlogin"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1986"
external: "https://learn.microsoft.com/en-us/windows/terminal/customize-settings/startup"
reference: "Microsoft · Windows Terminal"
related: [{"name": "AutoRun del intérprete de comandos", "slug": "windows-cmd-autorun"}, {"name": "Perfiles de PowerShell", "slug": "windows-power-shell-profiles"}]
image: "/assets/images/social/faramir.png"
---

La opción de inicio pertenece a la configuración de Terminal de un usuario. El fichero también puede enumerar varios perfiles disponibles.

## Qué contrastar

Identifica el perfil predeterminado de esa versión y busca el árbol de procesos de la sesión antes de atribuir actividad a un perfil concreto.
