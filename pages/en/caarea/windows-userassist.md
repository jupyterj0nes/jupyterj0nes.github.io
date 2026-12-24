---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-userassist"
permalink: "/en/artifacts/caarea/windows-userassist/"
title: "UserAssist"
description: "A ROT13-encoded entry may begin with a known-folder GUID."
system: "Windows"
guide: "windows-userassist"
guide_ref: "windows-userassist"
source_path: "NTUSER.DAT · Explorer\\UserAssist\\{GUID}\\Count"
artifacts: ["registry:userassist"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

A ROT13-encoded entry may begin with a known-folder GUID. Resolve it in the right profile, then check the counter and last run. Programs started inside a terminal can escape this view.
