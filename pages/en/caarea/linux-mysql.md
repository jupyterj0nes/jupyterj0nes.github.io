---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-mysql"
permalink: "/en/artifacts/caarea/linux-mysql/"
title: "MySQL history"
description: "Establish where the client ran."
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

Establish where the client ran. Verify the server and database in connection logs before attributing statements to a particular instance.
