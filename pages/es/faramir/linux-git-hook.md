---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-git-hook"
permalink: "/es/artifacts/faramir/linux-git-hook/"
title: "Hooks de repositorios Git"
description: "Conserva el repositorio y el nombre del hook. Dos árboles de trabajo pueden depender de un mismo directorio compartido."
system: "Linux"
source_path: ".git/hooks/ · core.hooksPath"
technique: "linux:git:hook"
action: "get-linux-persistence"
artifacts: ["linux:git:hook"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L213"
external: "https://git-scm.com/docs/githooks"
reference: "Git · hooks"
related: [{"name": "Referencias a comandos en Git", "slug": "linux-git-config-command"}, {"name": "Archivos .pth de Python", "slug": "linux-python-pth-import"}]
image: "/assets/images/social/faramir.png"
---

Conserva el repositorio y el nombre del hook. Dos árboles de trabajo pueden depender de un mismo directorio compartido.

## Qué contrastar

Revisa los permisos y la configuración efectiva. Busca evidencia de la operación Git correspondiente sin ejecutar el contenido recuperado.
