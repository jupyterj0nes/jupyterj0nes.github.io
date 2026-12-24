---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-sqlite"
permalink: "/en/artifacts/caarea/linux-sqlite/"
title: "SQLite history"
description: "Check for database changes during the session."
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

Check for database changes during the session. For relative paths recover the directory from which the client started. Preserve the WAL alongside the database.
