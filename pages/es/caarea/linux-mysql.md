---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-mysql"
permalink: "/es/artifacts/caarea/linux-mysql/"
title: "MySQL history"
description: "Identifica en qué equipo estaba el cliente."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.mysql_history"
artifacts: ["linux:repl:mysql_history"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Identifica en qué equipo estaba el cliente. Comprueba el servidor y la base de datos en registros de conexión antes de atribuir a una instancia las sentencias del historial.
