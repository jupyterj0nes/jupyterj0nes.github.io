---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-psql"
permalink: "/es/artifacts/caarea/linux-psql/"
title: "psql history"
description: "Distingue las órdenes internas de psql de las sentencias SQL."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.psql_history"
artifacts: ["linux:repl:psql_history"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Distingue las órdenes internas de psql de las sentencias SQL. Busca cambios de conexión y comprueba el rol efectivo con los registros de PostgreSQL.
