---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-bash"
permalink: "/en/artifacts/caarea/linux-bash/"
title: "Bash history"
description: "Look for epoch markers before assigning individual times."
system: "Linux"
guide: "linux-shell-histories"
guide_ref: "linux-shell-histories"
source_path: "~/.bash_history"
artifacts: ["linux:shell:bash_history"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/histories.rs"
external: "https://man7.org/linux/man-pages/man1/bash.1.html"
reference: "bash.1"
image: "/assets/images/social/caarea.png"
---

Look for epoch markers before assigning individual times. Concurrent sessions can flush histories in a different order from execution. Corroborate the command in auditd.
