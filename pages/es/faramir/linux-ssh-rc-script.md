---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-ssh-rc-script"
permalink: "/es/artifacts/faramir/linux-ssh-rc-script/"
title: "Scripts de sesión de SSH"
description: "Distingue la copia del sistema de la copia del usuario. La configuración efectiva determina qué fichero corresponde revisar para la sesión."
system: "Linux"
source_path: "/etc/ssh/sshrc · ~/.ssh/rc"
technique: "linux:ssh:rc_script"
action: "get-linux-persistence"
artifacts: ["linux:ssh:rc_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L179"
external: "https://man.openbsd.org/sshd.8"
reference: "OpenSSH · sshd"
related: [{"name": "Perfiles de shell", "slug": "linux-shell"}, {"name": "Inicio automático del escritorio XDG", "slug": "linux-xdg-autostart"}, {"name": "Scripts de sesión X11", "slug": "linux-x11-session-script"}, {"name": "Generación del mensaje de bienvenida", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
---

Distingue la copia del sistema de la copia del usuario. La configuración efectiva determina qué fichero corresponde revisar para la sesión.

## Qué contrastar

Relaciona el perfil con un acceso aceptado y contrasta el contenido con la versión administrada del servidor.
