---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-motd-script"
permalink: "/es/artifacts/faramir/linux-motd-script/"
title: "Generación del mensaje de bienvenida"
description: "El texto de bienvenida que recibió un usuario puede haberse generado antes de su conexión. La fila identifica el script disponible."
system: "Linux"
source_path: "/etc/update-motd.d/"
technique: "linux:motd:script"
action: "get-linux-persistence"
artifacts: ["linux:motd:script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L177"
external: "https://manpages.debian.org/bookworm/libpam-modules/pam_motd.8.en.html"
reference: "Debian · pam_motd.8"
related: [{"name": "Perfiles de shell", "slug": "linux-shell"}, {"name": "Scripts de sesión de SSH", "slug": "linux-ssh-rc-script"}, {"name": "Inicio automático del escritorio XDG", "slug": "linux-xdg-autostart"}, {"name": "Scripts de sesión X11", "slug": "linux-x11-session-script"}]
image: "/assets/images/social/faramir.png"
---

El texto de bienvenida que recibió un usuario puede haberse generado antes de su conexión. La fila identifica el script disponible.

## Qué contrastar

Comprueba el mecanismo de actualización de la distribución y contrasta la versión del script con el paquete que lo instaló.
