---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-file"
permalink: "/es/artifacts/faramir/linux-file/"
title: "Rastros de archivos en el diario ext4"
description: "Un nombre recuperado puede ser todo lo que queda del fichero. Si se conserva contenido interpretable, la etiqueta puede identificar una técnica más específica."
system: "Linux"
source_path: "ext4 · jbd2 · linux:deleted:file / linux:previous_version:file"
technique: "linux:file"
action: "get-linux-persistence"
artifacts: ["linux:deleted:file", "linux:previous_version:file"]
search_ids: "deleted previous_version ext4 jbd2"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/mod.rs#L151"
external: "https://docs.kernel.org/filesystems/ext4/journal.html"
reference: "Linux · JBD2"
related: [{"name": "Persistencia recuperada del Registro", "slug": "windows-deleted-persistence"}, {"name": "Procesos observados en la captura", "slug": "linux-process"}]
image: "/assets/images/social/faramir.png"
---

Un nombre recuperado puede ser todo lo que queda del fichero. Si se conserva contenido interpretable, la etiqueta puede identificar una técnica más específica.

## Qué contrastar

Guarda la transacción y el tipo de recuperación. Distingue el momento de escritura de la versión anterior del momento de borrado y de cualquier ejecución.
