---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-app-cert-dlls"
permalink: "/es/artifacts/faramir/windows-app-cert-dlls/"
title: "AppCertDlls"
description: "El dato útil es la biblioteca referenciada. Guarda también el nombre del valor porque dos productos pueden registrar entradas distintas para el mismo archivo."
system: "Windows"
source_path: "SYSTEM · Control\\Session Manager\\AppCertDlls"
technique: "appcertdlls_properties_"
action: "get-app-cert-dlls"
artifacts: ["windows:persistence:appcertdlls_properties_"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1349"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Bibliotecas de idioma del índice", "slug": "windows-nldp-dll-override-path"}, {"name": "Extensiones de directiva de grupo", "slug": "windows-gp-extension-dlls"}, {"name": "Bibliotecas AppInit", "slug": "windows-app-init-dlls"}]
image: "/assets/images/social/faramir.png"
---

El dato útil es la biblioteca referenciada. Guarda también el nombre del valor porque dos productos pueden registrar entradas distintas para el mismo archivo.

## Qué contrastar

Contrasta la huella con el paquete instalado y busca telemetría de carga de imagen en el intervalo investigado.
