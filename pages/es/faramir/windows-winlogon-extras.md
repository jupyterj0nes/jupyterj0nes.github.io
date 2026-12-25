---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-winlogon-extras"
permalink: "/es/artifacts/faramir/windows-winlogon-extras/"
title: "Programas auxiliares de Winlogon"
description: "La misma etiqueta del CSV puede corresponder a valores de funciones y épocas distintas. El nombre del valor conserva esa diferencia."
system: "Windows"
source_path: "Winlogon · Taskman / AppSetup / GinaDLL / UIHost / System / VMApplet"
technique: "winlogon_helper_program"
action: "get-winlogon-extras"
artifacts: ["windows:persistence:winlogon_helper_program"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L131"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Valores heredados de Explorer", "slug": "windows-explorer-load"}, {"name": "Winlogon y Userinit", "slug": "windows-winlogon-userinit"}, {"name": "El shell de Winlogon", "slug": "windows-winlogon-shell"}, {"name": "MPNotify en Winlogon", "slug": "windows-winlogon-mp-notify"}]
image: "/assets/images/social/faramir.png"
---

La misma etiqueta del CSV puede corresponder a valores de funciones y épocas distintas. El nombre del valor conserva esa diferencia.

## Qué contrastar

Comprueba la versión del sistema y la vigencia de ese componente antes de incluirlo en una secuencia de inicio de sesión.
