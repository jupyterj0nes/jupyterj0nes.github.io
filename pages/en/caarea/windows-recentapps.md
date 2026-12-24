---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-recentapps"
permalink: "/en/artifacts/caarea/windows-recentapps/"
title: "RecentApps"
description: "Check the Windows build before treating a missing key as lost evidence."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Search\\RecentApps"
artifacts: ["registry:recentapps"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Check the Windows build before treating a missing key as lost evidence. Where present, correlate the application ID with recent items in that profile and retain the original time field.
