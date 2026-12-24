---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-typedpaths"
permalink: "/en/artifacts/caarea/windows-typedpaths/"
title: "TypedPaths"
description: "A UNC path entered in Explorer gives you a server and share to investigate."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\TypedPaths"
artifacts: ["registry:typedpaths"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-5145"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

A UNC path entered in Explorer gives you a server and share to investigate. Check the server events for a successful access and the account that obtained it.
