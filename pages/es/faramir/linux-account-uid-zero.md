---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-account-uid-zero"
permalink: "/es/artifacts/faramir/linux-account-uid-zero/"
title: "Cuentas adicionales con UID 0"
description: "Faramir señala nombres distintos de root que comparten su identificador numérico. Un registro que solo conserva UID 0 puede ser ambiguo."
system: "Linux"
source_path: "/etc/passwd · UID 0"
technique: "linux:account:uid_zero"
action: "get-linux-persistence"
artifacts: ["linux:account:uid_zero"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L273"
external: "https://man7.org/linux/man-pages/man5/passwd.5.html"
reference: "passwd(5)"
related: [{"name": "Reglas NOPASSWD de sudo", "slug": "linux-sudoers-nopasswd"}, {"name": "Excepciones Defaults de sudo", "slug": "linux-sudoers-defaults-override"}, {"name": "Decisiones de autorización de polkit", "slug": "linux-polkit-rule-yes"}]
image: "/assets/images/social/faramir.png"
---

Faramir señala nombres distintos de root que comparten su identificador numérico. Un registro que solo conserva UID 0 puede ser ambiguo.

## Qué contrastar

Cruza el nombre de inicio de sesión con los registros de autenticación y el identificador de auditoría original, cuando exista.
