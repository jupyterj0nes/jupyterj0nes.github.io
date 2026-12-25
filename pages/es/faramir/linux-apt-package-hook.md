---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-apt-package-hook"
permalink: "/es/artifacts/faramir/linux-apt-package-hook/"
title: "Acciones de APT"
description: "Una actualización puede producir varias acciones auxiliares. Conserva la fase de la operación que aparece en el fragmento de configuración."
system: "Linux"
source_path: "/etc/apt/apt.conf · /etc/apt/apt.conf.d/"
technique: "linux:apt:package_hook"
action: "get-linux-persistence"
artifacts: ["linux:apt:package_hook"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/package_manager.rs#L55"
external: "https://manpages.debian.org/bookworm/apt/apt.conf.5.en.html"
reference: "Debian · apt.conf.5"
related: [{"name": "Scripts de logrotate", "slug": "linux-logrotate-script"}, {"name": "Complementos de DNF y Yum", "slug": "linux-pkg-plugin"}]
image: "/assets/images/social/faramir.png"
---

Una actualización puede producir varias acciones auxiliares. Conserva la fase de la operación que aparece en el fragmento de configuración.

## Qué contrastar

Compara el historial de APT y dpkg con las actualizaciones automáticas y la versión del paquete propietario.
