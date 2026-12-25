---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-modprobe-install-command"
permalink: "/es/artifacts/faramir/linux-modprobe-install-command/"
title: "Directivas de modprobe"
description: "Una directiva de instalación puede formar parte de la política corporativa para impedir la carga de ciertos módulos. Revisa la línea completa."
system: "Linux"
source_path: "/etc/modprobe.d/ · install"
technique: "linux:modprobe:install_command"
action: "get-linux-persistence"
artifacts: ["linux:modprobe:install_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/modules.rs#L52"
external: "https://manpages.debian.org/bookworm/kmod/modprobe.d.5.en.html"
reference: "Debian · modprobe.d.5"
related: [{"name": "Lista de módulos del kernel", "slug": "linux-kernel-module-load"}, {"name": "Programas auxiliares del núcleo", "slug": "linux-sysctl-kernel-helper"}]
image: "/assets/images/social/faramir.png"
---

Una directiva de instalación puede formar parte de la política corporativa para impedir la carga de ciertos módulos. Revisa la línea completa.

## Qué contrastar

Contrasta la regla con el perfil de endurecimiento del equipo y los registros de carga del núcleo.
