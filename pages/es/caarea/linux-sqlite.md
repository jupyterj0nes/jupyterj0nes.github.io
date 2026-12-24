---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-sqlite"
permalink: "/es/artifacts/caarea/linux-sqlite/"
title: "SQLite history"
description: "Revisa si el usuario cambió de base durante la sesión."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.sqlite_history"
artifacts: ["linux:repl:sqlite_history"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Revisa si el usuario cambió de base durante la sesión. En rutas relativas busca el directorio desde el que abrió el cliente. Conserva el WAL junto al fichero principal.
