---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-featureusage"
permalink: "/es/artifacts/caarea/windows-featureusage/"
title: "FeatureUsage"
description: "Conserva el nombre de la subclave junto al contador."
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

Conserva el nombre de la subclave junto al contador. AppSwitched y AppLaunch describen interacciones diferentes. Un usuario puede cambiar diez veces a una ventana que abrió una sola vez.
