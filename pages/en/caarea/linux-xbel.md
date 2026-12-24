---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-xbel"
permalink: "/en/artifacts/caarea/linux-xbel/"
title: "GTK · recently-used.xbel"
description: "The reader prefers application modification time, falling back to bookmark modification and then addition."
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

The reader prefers application modification time, falling back to bookmark modification and then addition. Check the XML before assigning the same time to two applications associated with one URI.
