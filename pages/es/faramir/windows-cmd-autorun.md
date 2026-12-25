---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-cmd-autorun"
permalink: "/es/artifacts/faramir/windows-cmd-autorun/"
title: "AutoRun del intérprete de comandos"
description: "Un equipo puede tener entradas en el ámbito de máquina y en el del usuario. Identifica el perfil antes de relacionarlas con una consola concreta."
system: "Windows"
source_path: "HKLM / HKCU · Software\\Microsoft\\Command Processor · AutoRun"
technique: "command_processor_autorun_key"
action: "get-cmd-autorun"
artifacts: ["windows:persistence:command_processor_autorun_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1313"
external: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmd"
reference: "Microsoft · cmd"
related: [{"name": "Perfiles de PowerShell", "slug": "windows-power-shell-profiles"}, {"name": "Windows Terminal al iniciar sesión", "slug": "windows-terminal-profile-start-on-user-login"}]
image: "/assets/images/social/faramir.png"
---

Un equipo puede tener entradas en el ámbito de máquina y en el del usuario. Identifica el perfil antes de relacionarlas con una consola concreta.

## Qué contrastar

Revisa la línea con la que se abrió esa consola y las personalizaciones del entorno de desarrollo.
