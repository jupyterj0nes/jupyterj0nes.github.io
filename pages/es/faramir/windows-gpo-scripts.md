---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-gpo-scripts"
permalink: "/es/artifacts/faramir/windows-gpo-scripts/"
title: "Scripts de directiva de grupo"
description: "Distingue arranque y apagado de inicio y cierre de sesión. El contexto del equipo o del usuario cambia la cuenta que debes buscar."
system: "Windows"
source_path: "GroupPolicy\\Machine / User · scripts.ini / psscripts.ini"
technique: "group_policy_script"
action: "get-gpo-scripts"
artifacts: ["windows:persistence:group_policy_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L302"
external: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/dn789196(v=ws.11)"
reference: "Microsoft · Group Policy scripts"
related: [{"name": "Active Setup y StubPath", "slug": "windows-active-setup"}, {"name": "Run de las directivas de Explorer", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

Distingue arranque y apagado de inicio y cierre de sesión. El contexto del equipo o del usuario cambia la cuenta que debes buscar.

## Qué contrastar

Compara la versión local del script con la copia de la directiva aplicable en ese momento.
