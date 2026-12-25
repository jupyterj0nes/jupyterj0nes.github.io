---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-sudoers-defaults-override"
permalink: "/es/artifacts/faramir/linux-sudoers-defaults-override/"
title: "Excepciones Defaults de sudo"
description: "Una excepción puede aplicarse a un usuario, equipo o comando. El orden de lectura de los fragmentos importa al reconstruir el resultado."
system: "Linux"
source_path: "/etc/sudoers · /etc/sudoers.d · Defaults"
technique: "linux:sudoers:defaults_override"
action: "get-linux-persistence"
artifacts: ["linux:sudoers:defaults_override"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/sudoers.rs#L60"
external: "https://manpages.debian.org/bookworm/sudo/sudoers.5.en.html"
reference: "Debian · sudoers.5"
related: [{"name": "Reglas NOPASSWD de sudo", "slug": "linux-sudoers-nopasswd"}, {"name": "Decisiones de autorización de polkit", "slug": "linux-polkit-rule-yes"}, {"name": "Cuentas adicionales con UID 0", "slug": "linux-account-uid-zero"}]
image: "/assets/images/social/faramir.png"
---

Una excepción puede aplicarse a un usuario, equipo o comando. El orden de lectura de los fragmentos importa al reconstruir el resultado.

## Qué contrastar

Conserva los ficheros incluidos y compáralos con la política vigente en la fecha investigada.
