---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-logrotate-script"
permalink: "/es/artifacts/faramir/linux-logrotate-script/"
title: "Scripts de logrotate"
description: "El momento de un script depende del bloque de rotación al que pertenece. Distingue las acciones de apertura, cierre y rotación individual."
system: "Linux"
source_path: "/etc/logrotate.conf · /etc/logrotate.d/"
technique: "linux:logrotate:script"
action: "get-linux-persistence"
artifacts: ["linux:logrotate:script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L122"
external: "https://manpages.debian.org/bookworm/logrotate/logrotate.8.en.html"
reference: "Debian · logrotate.8"
related: [{"name": "Acciones de APT", "slug": "linux-apt-package-hook"}, {"name": "Complementos de DNF y Yum", "slug": "linux-pkg-plugin"}]
image: "/assets/images/social/faramir.png"
---

El momento de un script depende del bloque de rotación al que pertenece. Distingue las acciones de apertura, cierre y rotación individual.

## Qué contrastar

Compara el estado de logrotate con los nombres y fechas de los registros rotados. Conserva las directivas compartidas del bloque.
