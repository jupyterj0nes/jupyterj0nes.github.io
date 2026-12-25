---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-shell-service-object-delay-load"
permalink: "/es/artifacts/faramir/windows-shell-service-object-delay-load/"
title: "Objetos de servicio del shell"
description: "La fila suele dar un identificador de clase. El archivo al que corresponde puede estar descrito en otra parte del Registro."
system: "Windows"
source_path: "CurrentVersion\\ShellServiceObjectDelayLoad"
technique: "shellserviceobjectdelayload"
action: "get-shell-service-object-delay-load"
artifacts: ["windows:persistence:shellserviceobjectdelayload"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L94"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Extensiones de Explorer y BHO", "slug": "windows-shell-extensions"}, {"name": "Registro COM por usuario", "slug": "windows-com-hijacking"}, {"name": "Controladores de limpieza de disco", "slug": "windows-disk-cleanup-handlers"}]
image: "/assets/images/social/faramir.png"
---

La fila suele dar un identificador de clase. El archivo al que corresponde puede estar descrito en otra parte del Registro.

## Qué contrastar

Resuelve el CLSID en la vista pertinente y contrasta el servidor resultante con las cargas de Explorer.
