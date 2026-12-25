---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-pam-custom-module-path"
permalink: "/es/artifacts/faramir/linux-pam-custom-module-path/"
title: "Rutas de módulos PAM"
description: "Una ruta externa al directorio habitual puede pertenecer a un agente de autenticación comercial. Identifica la arquitectura y el paquete propietario."
system: "Linux"
source_path: "/etc/pam.d/ · /lib/security · /usr/lib/security"
technique: "linux:pam:custom_module_path"
action: "get-linux-persistence"
artifacts: ["linux:pam:custom_module_path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/pam.rs#L121"
external: "https://man7.org/linux/man-pages/man5/pam.d.5.html"
reference: "pam.d(5)"
related: [{"name": "Referencias a pam_exec", "slug": "linux-pam-exec-backdoor"}, {"name": "Posición de pam_permit", "slug": "linux-pam-permit-bypass"}]
image: "/assets/images/social/faramir.png"
---

Una ruta externa al directorio habitual puede pertenecer a un agente de autenticación comercial. Identifica la arquitectura y el paquete propietario.

## Qué contrastar

Contrasta la huella con la distribución del proveedor y determina qué servicios incluyen esa pila.
