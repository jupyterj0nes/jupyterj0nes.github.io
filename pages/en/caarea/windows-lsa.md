---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-lsa"
permalink: "/en/artifacts/caarea/windows-lsa/"
title: "Security 4611"
description: "Compare the registered logon process name across boots on the same OS build."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Security.evtx · LogonProcessName"
artifacts: ["evtx:4611"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Compare the registered logon process name across boots on the same OS build. This time dates registration with LSA. Look for process creation separately.
