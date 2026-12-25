---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-pkg-plugin"
permalink: "/es/artifacts/faramir/linux-pkg-plugin/"
title: "Complementos de DNF y Yum"
description: "Separa el fichero del complemento de su configuración. Tras una migración pueden quedar restos del gestor de paquetes anterior."
system: "Linux"
source_path: "/etc/dnf/plugins/ · /etc/yum/pluginconf.d/ · dnf-plugins / yum-plugins"
technique: "linux:pkg:plugin"
action: "get-linux-persistence"
artifacts: ["linux:pkg:plugin"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L190"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "Scripts de logrotate", "slug": "linux-logrotate-script"}, {"name": "Acciones de APT", "slug": "linux-apt-package-hook"}]
image: "/assets/images/social/faramir.png"
---

Separa el fichero del complemento de su configuración. Tras una migración pueden quedar restos del gestor de paquetes anterior.

## Qué contrastar

Identifica la versión activa del gestor y consulta el historial de transacciones y la propiedad RPM de los archivos.
