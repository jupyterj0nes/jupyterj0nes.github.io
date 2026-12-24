---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-jumplist-custom"
permalink: "/en/artifacts/caarea/windows-jumplist-custom/"
title: "Jump Lists · CustomDestinations"
description: "The application chooses what it publishes."
system: "Windows"
guide: "windows-jump-lists-lnk"
guide_ref: "windows-jump-lists-lnk"
source_path: "Recent\\CustomDestinations\\*.customDestinations-ms"
artifacts: ["jumplist:custom"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/jumplists.rs"
external: "https://github.com/EricZimmerman/JLECmd"
reference: "JLECmd"
image: "/assets/images/social/caarea.png"
---

The application chooses what it publishes. A fixed task can exist before anyone clicks it. Recover the embedded link target and arguments and check for a matching process start.
