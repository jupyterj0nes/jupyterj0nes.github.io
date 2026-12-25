---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-x11-session-script"
permalink: "/es/artifacts/faramir/linux-x11-session-script/"
title: "Scripts de sesión X11"
description: "Un directorio personal puede conservar scripts de un escritorio que el usuario ya no utiliza. Determina el gestor de sesión de la fecha investigada."
system: "Linux"
source_path: "Xsession.d · ~/.xprofile · ~/.xsession · ~/.xinitrc"
technique: "linux:x11:session_script"
action: "get-linux-persistence"
artifacts: ["linux:x11:session_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L180"
external: "https://manpages.debian.org/bookworm/x11-common/Xsession.5.en.html"
reference: "Debian · Xsession.5"
related: [{"name": "Perfiles de shell", "slug": "linux-shell"}, {"name": "Scripts de sesión de SSH", "slug": "linux-ssh-rc-script"}, {"name": "Inicio automático del escritorio XDG", "slug": "linux-xdg-autostart"}, {"name": "Generación del mensaje de bienvenida", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
---

Un directorio personal puede conservar scripts de un escritorio que el usuario ya no utiliza. Determina el gestor de sesión de la fecha investigada.

## Qué contrastar

Consulta los registros de la sesión gráfica y comprueba qué ruta de inicio procesó realmente el gestor.
