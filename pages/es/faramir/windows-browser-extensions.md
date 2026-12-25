---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-browser-extensions"
permalink: "/es/artifacts/faramir/windows-browser-extensions/"
title: "Extensiones de navegador en Windows"
description: "Separa la instalación impuesta por directiva de la copia encontrada en un perfil. El identificador de extensión conecta las dos evidencias."
system: "Windows"
source_path: "Chromium · Preferences / Secure Preferences / Extensions · Firefox · extensions.json"
technique: "browser_extension"
action: "get-browser-extensions"
artifacts: ["windows:persistence:browser_extension"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L635"
external: "https://learn.microsoft.com/en-us/deployedge/microsoft-edge-browser-policies/extensioninstallforcelist"
reference: "Microsoft · Microsoft Edge · ExtensionInstallForcelist"
related: [{"name": "Extensiones de navegador en Linux", "slug": "linux-browser"}]
image: "/assets/images/social/faramir.png"
---

Separa la instalación impuesta por directiva de la copia encontrada en un perfil. El identificador de extensión conecta las dos evidencias.

## Qué contrastar

Compara versión, procedencia y estado habilitado por perfil. Los permisos solicitados no demuestran que se usaran.
