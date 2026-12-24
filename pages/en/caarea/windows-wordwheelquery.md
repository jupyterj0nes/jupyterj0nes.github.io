---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-wordwheelquery"
permalink: "/en/artifacts/caarea/windows-wordwheelquery/"
title: "WordWheelQuery"
description: "A search term can name a file that Explorer never found."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\WordWheelQuery"
artifacts: ["registry:wordwheelquery"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

A search term can name a file that Explorer never found. Use the term to find variants in the MFT, then check RecentDocs for subsequent interaction.
