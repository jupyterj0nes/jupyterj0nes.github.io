---
samples: ["registry:tracing"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-tracing"
permalink: "/en/artifacts/caarea/windows-tracing/"
title: "Tracing · RASAPI32"
description: "The subkey commonly preserves an executable name."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "SOFTWARE · Microsoft\\Tracing\\*_RASAPI32"
artifacts: ["registry:tracing"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

The subkey commonly preserves an executable name. Recover the full image path from process records. Check connections or SRUM before attributing outbound traffic, especially with duplicate filenames.
