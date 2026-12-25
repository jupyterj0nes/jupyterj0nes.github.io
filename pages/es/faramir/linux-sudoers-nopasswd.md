---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-sudoers-nopasswd"
permalink: "/es/artifacts/faramir/linux-sudoers-nopasswd/"
title: "Reglas NOPASSWD de sudo"
description: "La etiqueta aislada pierde el usuario, el destino y el conjunto de comandos. Recupera también los alias a los que hace referencia la regla."
system: "Linux"
source_path: "/etc/sudoers · /etc/sudoers.d · NOPASSWD"
technique: "linux:sudoers:nopasswd"
action: "get-linux-persistence"
artifacts: ["linux:sudoers:nopasswd"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/sudoers.rs#L46"
external: "https://manpages.debian.org/bookworm/sudo/sudoers.5.en.html"
reference: "Debian · sudoers.5"
related: [{"name": "Excepciones Defaults de sudo", "slug": "linux-sudoers-defaults-override"}, {"name": "Decisiones de autorización de polkit", "slug": "linux-polkit-rule-yes"}, {"name": "Cuentas adicionales con UID 0", "slug": "linux-account-uid-zero"}]
image: "/assets/images/social/faramir.png"
---

La etiqueta aislada pierde el usuario, el destino y el conjunto de comandos. Recupera también los alias a los que hace referencia la regla.

## Qué contrastar

Compara sus destinatarios con las cuentas de automatización y busca usos concretos en los registros de sudo.
