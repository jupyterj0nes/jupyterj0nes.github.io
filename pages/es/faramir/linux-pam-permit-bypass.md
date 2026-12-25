---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-pam-permit-bypass"
permalink: "/es/artifacts/faramir/linux-pam-permit-bypass/"
title: "Posición de pam_permit"
description: "La posición y el campo de control cambian la interpretación del módulo. Faramir distingue ciertos usos habituales al final de la pila."
system: "Linux"
source_path: "/etc/pam.d/ · pam_permit.so"
technique: "linux:pam:permit_bypass"
action: "get-linux-persistence"
artifacts: ["linux:pam:permit_bypass"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/pam.rs#L103"
external: "https://manpages.debian.org/bookworm/libpam-modules/pam_permit.8.en.html"
reference: "Debian · pam_permit.8"
related: [{"name": "Referencias a pam_exec", "slug": "linux-pam-exec-backdoor"}, {"name": "Rutas de módulos PAM", "slug": "linux-pam-custom-module-path"}]
image: "/assets/images/social/faramir.png"
---

La posición y el campo de control cambian la interpretación del módulo. Faramir distingue ciertos usos habituales al final de la pila.

## Qué contrastar

Expande las inclusiones y revisa el resultado de la autenticación para ese servicio antes de sacar conclusiones.
