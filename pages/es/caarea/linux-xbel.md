---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-xbel"
permalink: "/es/artifacts/caarea/linux-xbel/"
title: "GTK · recently-used.xbel"
description: "El lector prioriza la modificación de la aplicación."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "~/.local/share/recently-used.xbel"
search_ids: ".local share recent documents"
artifacts: ["linux:gui:recently_used"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/xbel.rs"
external: "https://docs.gtk.org/glib/struct.BookmarkFile.html"
reference: "GLib · BookmarkFile"
image: "/assets/images/social/caarea.png"
---

El lector prioriza la modificación de la aplicación. Si falta usa la modificación del marcador y después su fecha de alta. Consulta el XML antes de atribuir el mismo instante a dos aplicaciones asociadas al mismo URI.
