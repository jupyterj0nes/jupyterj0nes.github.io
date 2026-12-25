---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-power-shell-profiles"
permalink: "/es/artifacts/faramir/windows-power-shell-profiles/"
title: "Perfiles de PowerShell"
description: "El mismo usuario puede tener perfiles para distintas ediciones y hosts. Conserva el nombre completo del fichero y la carpeta de documentos efectiva."
system: "Windows"
source_path: "WindowsPowerShell / PowerShell · *profile.ps1"
technique: "powershell_profile_script"
action: "get-power-shell-profiles"
artifacts: ["windows:persistence:powershell_profile_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1960"
external: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_profiles"
reference: "Microsoft · PowerShell"
related: [{"name": "AutoRun del intérprete de comandos", "slug": "windows-cmd-autorun"}, {"name": "Windows Terminal al iniciar sesión", "slug": "windows-terminal-profile-start-on-user-login"}]
image: "/assets/images/social/faramir.png"
execution: "windows-powershell-execution-logs"
---

El mismo usuario puede tener perfiles para distintas ediciones y hosts. Conserva el nombre completo del fichero y la carpeta de documentos efectiva.

## Qué contrastar

Contrasta el contenido con los registros de bloques de script disponibles. La fecha del archivo indica un cambio, no una sesión.
