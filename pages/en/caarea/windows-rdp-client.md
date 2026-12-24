---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-rdp-client"
permalink: "/en/artifacts/caarea/windows-rdp-client/"
title: "RDP · Terminal Server Client"
description: "A cached username hint gives you a starting point for the session search."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Microsoft\\Terminal Server Client\\Servers"
artifacts: ["registry:rdp_client"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

A cached username hint gives you a starting point for the session search. Check the destination host’s logs for that server and account before reporting a successful remote logon.
