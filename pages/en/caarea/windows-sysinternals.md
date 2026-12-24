---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-sysinternals"
permalink: "/en/artifacts/caarea/windows-sysinternals/"
title: "Sysinternals · EulaAccepted"
description: "License acceptance can be preconfigured."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Software\\Sysinternals"
artifacts: ["registry:sysinternals"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

License acceptance can be preconfigured. Check the tool name against Prefetch or Sysmon. A later registry edit can change the key time without another launch.
