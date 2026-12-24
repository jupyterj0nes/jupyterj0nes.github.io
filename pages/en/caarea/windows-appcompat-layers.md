---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-appcompat-layers"
permalink: "/en/artifacts/caarea/windows-appcompat-layers/"
title: "AppCompatFlags · Layers"
description: "Check whether the layer applies to one profile or the whole computer before attributing the change."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "SOFTWARE / NTUSER.DAT · AppCompatFlags\\Layers"
artifacts: ["registry:appcompat:layers"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Check whether the layer applies to one profile or the whole computer before attributing the change. The path identifies the program targeted by the setting. Verify its launch separately.
