---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-less"
permalink: "/en/artifacts/caarea/linux-less/"
title: "less · .lesshst"
description: "Identify the history section first."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.lesshst"
artifacts: ["linux:pager:less_history", "linux:pager:less_shell"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Identify the history section first. A search string in the pager can resemble a command. Cross-check external invocations against children of less.
