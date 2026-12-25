---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-git-config-command"
permalink: "/es/artifacts/faramir/linux-git-config-command/"
title: "Referencias a comandos en Git"
description: "Una entrada global y otra local pueden asignar valores distintos a la misma opción. Conserva la sección y el fichero de procedencia."
system: "Linux"
source_path: "/etc/gitconfig · ~/.gitconfig · .git/config"
technique: "linux:git:config_command"
action: "get-linux-persistence"
artifacts: ["linux:git:config_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L275"
external: "https://git-scm.com/docs/git-config"
reference: "Git · config"
related: [{"name": "Hooks de repositorios Git", "slug": "linux-git-hook"}, {"name": "Archivos .pth de Python", "slug": "linux-python-pth-import"}]
image: "/assets/images/social/faramir.png"
---

Una entrada global y otra local pueden asignar valores distintos a la misma opción. Conserva la sección y el fichero de procedencia.

## Qué contrastar

Reconstruye la configuración aplicable al usuario y repositorio investigados. Distingue las herramientas corporativas de los cambios locales.
