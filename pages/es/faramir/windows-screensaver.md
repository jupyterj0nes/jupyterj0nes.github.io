---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-screensaver"
permalink: "/es/artifacts/faramir/windows-screensaver/"
title: "Protector de pantalla del usuario"
description: "La ruta pertenece a un perfil concreto. Identifica la directiva aplicada y el estado del protector durante la sesión investigada."
system: "Windows"
source_path: "NTUSER.DAT · Control Panel\\Desktop · SCRNSAVE.EXE"
technique: "screensaver"
action: "get-screensaver"
artifacts: ["windows:persistence:screensaver"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1793"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}]
image: "/assets/images/social/faramir.png"
---

La ruta pertenece a un perfil concreto. Identifica la directiva aplicada y el estado del protector durante la sesión investigada.

## Qué contrastar

Compara el binario con la distribución corporativa y busca un inicio del proceso tras un periodo de inactividad.
