---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-capability-access"
permalink: "/en/artifacts/caarea/windows-capability-access/"
title: "CapabilityAccessManager"
description: "Separate permission from recorded use."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "ConsentStore · webcam / microphone / location"
artifacts: ["registry:capability_access"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Separate permission from recorded use. Inspect LastUsedTimeStart and LastUsedTimeStop when present. A camera interval alone cannot establish what was recorded or whether a file was saved.
