---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-jumplist-auto"
permalink: "/en/artifacts/caarea/windows-jumplist-auto/"
title: "Jump Lists · AutomaticDestinations"
description: "Keep the AppID from the filename."
system: "Windows"
guide: "windows-jump-lists-lnk"
guide_ref: "windows-jump-lists-lnk"
source_path: "Recent\\AutomaticDestinations\\*.automaticDestinations-ms"
artifacts: ["jumplist:automatic"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/jumplists.rs"
external: "https://github.com/EricZimmerman/JLECmd"
reference: "JLECmd"
image: "/assets/images/social/caarea.png"
---

Keep the AppID from the filename. A DestList entry associates a target with an application. Compare its last access with the target timestamps embedded in the shortcut.
