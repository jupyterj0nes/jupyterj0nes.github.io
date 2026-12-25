---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-python-pth-import"
permalink: "/es/artifacts/faramir/linux-python-pth-import/"
title: "Archivos .pth de Python"
description: "Faramir identifica líneas de importación en estos ficheros. Algunas distribuciones legítimas las incluyen como parte de su instalación."
system: "Linux"
source_path: "site-packages/ · dist-packages/ · *.pth"
technique: "linux:python:pth_import"
action: "get-linux-persistence"
artifacts: ["linux:python:pth_import"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L308"
external: "https://docs.python.org/3/library/site.html"
reference: "Python · site"
related: [{"name": "Hooks de repositorios Git", "slug": "linux-git-hook"}, {"name": "Referencias a comandos en Git", "slug": "linux-git-config-command"}]
image: "/assets/images/social/faramir.png"
---

Faramir identifica líneas de importación en estos ficheros. Algunas distribuciones legítimas las incluyen como parte de su instalación.

## Qué contrastar

Comprueba a qué intérprete o entorno virtual pertenece el directorio y coteja el archivo con el inventario de paquetes de ese entorno.
