---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-pam-exec-backdoor"
permalink: "/es/artifacts/faramir/linux-pam-exec-backdoor/"
title: "Referencias a pam_exec"
description: "El nombre del servicio PAM y la fase de la pila dan contexto a la línea. Puede tratarse de una acción de auditoría corporativa."
system: "Linux"
source_path: "/etc/pam.d/ · pam_exec.so"
technique: "linux:pam:exec_backdoor"
action: "get-linux-persistence"
artifacts: ["linux:pam:exec_backdoor"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/pam.rs#L86"
external: "https://manpages.debian.org/bookworm/libpam-modules/pam_exec.8.en.html"
reference: "Debian · pam_exec.8"
related: [{"name": "Posición de pam_permit", "slug": "linux-pam-permit-bypass"}, {"name": "Rutas de módulos PAM", "slug": "linux-pam-custom-module-path"}]
image: "/assets/images/social/faramir.png"
---

El nombre del servicio PAM y la fase de la pila dan contexto a la línea. Puede tratarse de una acción de auditoría corporativa.

## Qué contrastar

Verifica el archivo referenciado, su proveedor y los registros de esa fase. La etiqueta del lector es una pista de revisión.
