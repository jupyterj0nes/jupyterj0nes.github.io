---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-policies-run"
permalink: "/es/artifacts/faramir/windows-policies-run/"
title: "Run de las directivas de Explorer"
description: "Dos valores llamados igual pueden proceder de una directiva y del Run ordinario. La rama completa permite separar las fuentes."
system: "Windows"
source_path: "Windows\\CurrentVersion\\Policies\\Explorer\\Run"
technique: "policies_explorer_run_key"
action: "get-policies-run"
artifacts: ["windows:persistence:policies_explorer_run_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L60"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Run del Registro", "slug": "windows-run"}, {"name": "RunOnce y los instaladores", "slug": "windows-run-once"}, {"name": "Valores directos de RunEx", "slug": "windows-run-ex"}, {"name": "Secciones de RunOnceEx", "slug": "windows-run-once-ex"}]
image: "/assets/images/social/faramir.png"
---

Dos valores llamados igual pueden proceder de una directiva y del Run ordinario. La rama completa permite separar las fuentes.

## Qué contrastar

Contrasta la lista con las directivas aplicadas y la pertenencia del equipo a su unidad organizativa.
