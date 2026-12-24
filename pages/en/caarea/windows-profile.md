---
samples: ["registry:profile_logoff", "registry:profile_logon"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-profile"
permalink: "/en/artifacts/caarea/windows-profile/"
title: "ProfileList"
description: "Use the SID to join a profile to other artifacts."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "SOFTWARE · Microsoft\\Windows NT\\CurrentVersion\\ProfileList"
artifacts: ["registry:profile_logon", "registry:profile_logoff"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Use the SID to join a profile to other artifacts. Load and unload times can narrow the window. Check the Security logon type before inferring physical presence.
