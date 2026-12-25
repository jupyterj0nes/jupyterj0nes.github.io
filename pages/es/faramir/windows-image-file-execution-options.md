---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-image-file-execution-options"
permalink: "/es/artifacts/faramir/windows-image-file-execution-options/"
title: "IFEO y el depurador por imagen"
description: "El nombre de la subclave identifica al programa observado. El valor puede nombrar un segundo binario. Anota ambos para evitar confundir al depurador con la aplicación."
system: "Windows"
source_path: "Image File Execution Options · Debugger"
technique: "image_file_execution_options"
action: "get-image-file-execution-options"
artifacts: ["windows:persistence:image_file_execution_options"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1227"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "AeDebug tras un fallo", "slug": "windows-aedebug"}, {"name": "Bloqueos de aplicaciones y WER", "slug": "windows-wer-fault-hangs"}, {"name": "Monitor de salida de procesos", "slug": "windows-silent-process-exit"}, {"name": "Depurador administrado de .NET", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

El nombre de la subclave identifica al programa observado. El valor puede nombrar un segundo binario. Anota ambos para evitar confundir al depurador con la aplicación.

## Qué contrastar

Comprueba el rol del puesto y busca en los registros de procesos la línea completa que recibió el depurador.
