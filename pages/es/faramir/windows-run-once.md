---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-run-once"
permalink: "/es/artifacts/faramir/windows-run-once/"
title: "RunOnce y los instaladores"
description: "Una entrada aparece en una instantánea del lunes y falta el martes. Eso acota el cambio. Todavía queda por explicar quién o qué la retiró."
system: "Windows"
source_path: "HKCU / HKLM · Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce"
technique: "registry_runonce_key"
action: "get-run-once"
artifacts: ["windows:persistence:registry_runonce_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1184"
external: "https://learn.microsoft.com/en-us/windows/win32/setupapi/run-and-runonce-registry-keys"
reference: "Microsoft · Run / RunOnce"
related: [{"name": "Run del Registro", "slug": "windows-run"}, {"name": "Valores directos de RunEx", "slug": "windows-run-ex"}, {"name": "Secciones de RunOnceEx", "slug": "windows-run-once-ex"}, {"name": "Run de las directivas de Explorer", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

Una entrada aparece en una instantánea del lunes y falta el martes. Eso acota el cambio. Todavía queda por explicar quién o qué la retiró.

## Qué contrastar

Revisa los registros del instalador y el siguiente inicio de sesión apto. Una entrada puede desaparecer antes de que el programa termine.
