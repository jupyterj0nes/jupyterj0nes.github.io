---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-featureusage"
permalink: "/en/artifacts/caarea/windows-featureusage/"
title: "FeatureUsage"
description: "Keep the subkey name with the counter."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\FeatureUsage"
artifacts: ["registry:featureusage"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Keep the subkey name with the counter. AppSwitched and AppLaunch describe different interactions. Someone can switch to a window ten times after opening it once.
