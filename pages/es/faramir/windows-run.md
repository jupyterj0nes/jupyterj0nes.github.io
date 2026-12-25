---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-run"
permalink: "/es/artifacts/faramir/windows-run/"
title: "Run del Registro"
description: "Dos equipos muestran «Updater». Uno apunta a un directorio de instalación y otro a un perfil. Conserva el nombre del valor y la ruta completa junto al SID del perfil."
system: "Windows"
source_path: "HKCU / HKLM · Software\\Microsoft\\Windows\\CurrentVersion\\Run"
technique: "registry_run_key"
action: "get-run"
artifacts: ["windows:persistence:registry_run_key"]
search_ids: "Sysmon 13"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1179"
external: "https://learn.microsoft.com/en-us/windows/win32/setupapi/run-and-runonce-registry-keys"
reference: "Microsoft · Run / RunOnce"
related: [{"name": "RunOnce y los instaladores", "slug": "windows-run-once"}, {"name": "Valores directos de RunEx", "slug": "windows-run-ex"}, {"name": "Secciones de RunOnceEx", "slug": "windows-run-once-ex"}, {"name": "Run de las directivas de Explorer", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
clip: "s405-run-key"
execution: "windows-4688-process-creation"
example: "faramir-public-evidence"
---

Dos equipos muestran «Updater». Uno apunta a un directorio de instalación y otro a un perfil. Conserva el nombre del valor y la ruta completa junto al SID del perfil.

## Qué contrastar

El LastWrite corresponde a la clave. Busca el primer inicio de sesión posterior y contrasta el ejecutable con el 4688 de esa cuenta.
