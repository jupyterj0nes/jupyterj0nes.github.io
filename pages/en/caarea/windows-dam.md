---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-dam"
permalink: "/en/artifacts/caarea/windows-dam/"
title: "DAM"
description: "Check the active control set and older layouts without State."
system: "Windows"
guide: "windows-bam-dam"
guide_ref: "windows-bam-dam"
source_path: "SYSTEM · Services\\dam\\State\\UserSettings\\{SID}"
artifacts: ["registry:dam"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Check the active control set and older layouts without State. If BAM also names the same executable, compare the SID and time before counting two starts.
