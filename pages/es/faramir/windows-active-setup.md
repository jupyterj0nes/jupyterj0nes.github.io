---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-active-setup"
permalink: "/es/artifacts/faramir/windows-active-setup/"
title: "Active Setup y StubPath"
description: "Un componente instalado en la máquina puede haber completado su configuración en un perfil y seguir pendiente en otro. Usa el GUID como punto de unión."
system: "Windows"
source_path: "Software\\Microsoft\\Active Setup\\Installed Components · StubPath"
technique: "active_setup_stubpath"
action: "get-active-setup"
artifacts: ["windows:persistence:active_setup_stubpath"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1765"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Scripts de directiva de grupo", "slug": "windows-gpo-scripts"}, {"name": "Run de las directivas de Explorer", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

Un componente instalado en la máquina puede haber completado su configuración en un perfil y seguir pendiente en otro. Usa el GUID como punto de unión.

## Qué contrastar

Revisa las versiones por usuario y el historial de instalación antes de asignar la misma actividad a todas las sesiones.
