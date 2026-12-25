---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-xdg-autostart"
permalink: "/es/artifacts/faramir/linux-xdg-autostart/"
title: "Inicio automático del escritorio XDG"
description: "Puede existir un archivo con el mismo nombre en el perfil y en el directorio global. Conserva ambas versiones y el escritorio utilizado."
system: "Linux"
source_path: "~/.config/autostart/ · /etc/xdg/autostart/ · *.desktop"
technique: "linux:xdg:autostart"
action: "get-linux-persistence"
artifacts: ["linux:xdg:autostart"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/autostart.rs#L79"
external: "https://specifications.freedesktop.org/autostart-spec/latest/"
reference: "freedesktop.org · XDG"
related: [{"name": "Perfiles de shell", "slug": "linux-shell"}, {"name": "Scripts de sesión de SSH", "slug": "linux-ssh-rc-script"}, {"name": "Scripts de sesión X11", "slug": "linux-x11-session-script"}, {"name": "Generación del mensaje de bienvenida", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
---

Puede existir un archivo con el mismo nombre en el perfil y en el directorio global. Conserva ambas versiones y el escritorio utilizado.

## Qué contrastar

Revisa los indicadores de visibilidad y las restricciones por entorno antes de buscar un proceso en la sesión gráfica.
