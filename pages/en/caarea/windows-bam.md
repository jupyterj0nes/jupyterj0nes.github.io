---
samples: ["registry:bam"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-bam"
permalink: "/en/artifacts/caarea/windows-bam/"
title: "BAM"
description: "Keep the SID and device path before translating either."
system: "Windows"
guide: "windows-bam-dam"
guide_ref: "windows-bam-dam"
source_path: "SYSTEM · Services\\bam\\State\\UserSettings\\{SID}"
artifacts: ["registry:bam"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Keep the SID and device path before translating either. Map the volume on the original image. A later launch can overwrite the value, so a single timestamp cannot count launches.
