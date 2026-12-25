---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-app-init-dlls"
permalink: "/es/artifacts/faramir/windows-app-init-dlls/"
title: "Bibliotecas AppInit"
description: "La lista de bibliotecas puede sobrevivir a un cambio de política. Registra la vista del Registro y el estado de la configuración de carga del equipo."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Windows · AppInit_DLLs"
technique: "appinit_dlls"
action: "get-app-init-dlls"
artifacts: ["windows:persistence:appinit_dlls"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1650"
external: "https://learn.microsoft.com/en-us/windows/win32/dlls/secure-boot-and-appinit-dlls"
reference: "Microsoft · AppInit DLLs"
related: [{"name": "Bibliotecas de idioma del índice", "slug": "windows-nldp-dll-override-path"}, {"name": "Extensiones de directiva de grupo", "slug": "windows-gp-extension-dlls"}, {"name": "AppCertDlls", "slug": "windows-app-cert-dlls"}]
image: "/assets/images/social/faramir.png"
---

La lista de bibliotecas puede sobrevivir a un cambio de política. Registra la vista del Registro y el estado de la configuración de carga del equipo.

## Qué contrastar

Comprueba las restricciones de la versión de Windows y busca una carga real del módulo antes de estimar el alcance.
