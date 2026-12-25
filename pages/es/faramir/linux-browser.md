---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-browser"
permalink: "/es/artifacts/faramir/linux-browser/"
title: "Extensiones de navegador en Linux"
description: "Una política de instalación y una extensión presente en un perfil aportan datos distintos. Conserva el ID, la versión y el directorio personal."
system: "Linux"
source_path: "~/.config/chromium · ~/.mozilla/firefox · managed policies"
technique: "linux:browser"
action: "get-linux-persistence"
artifacts: ["linux:browser:extension", "linux:browser:extension_forced"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/browser.rs#L38"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "Extensiones de navegador en Windows", "slug": "windows-browser-extensions"}]
image: "/assets/images/social/faramir.png"
---

Una política de instalación y una extensión presente en un perfil aportan datos distintos. Conserva el ID, la versión y el directorio personal.

## Qué contrastar

Comprueba qué perfiles estaban en uso y si la política seguía vigente. Un equipo compartido puede tener más de una copia.
