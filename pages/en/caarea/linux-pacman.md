---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-pacman"
permalink: "/en/artifacts/caarea/linux-pacman/"
title: "pacman"
description: "Keep the command alongside the affected packages."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/pacman.log"
artifacts: ["linux:package:pacman*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Keep the command alongside the affected packages. A system update can produce many changes from one invocation. Review removals too.
