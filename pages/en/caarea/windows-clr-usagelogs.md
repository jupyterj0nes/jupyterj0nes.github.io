---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-clr-usagelogs"
permalink: "/en/artifacts/caarea/windows-clr-usagelogs/"
title: ".NET CLR · UsageLogs"
description: "The log filename identifies the runtime host."
system: "Windows"
guide: "windows-powershell-execution-logs"
guide_ref: "windows-powershell-execution-logs"
source_path: "AppData\\Local\\Microsoft\\CLR_v4.0\\UsageLogs\\*.exe.log"
artifacts: ["dotnet:usagelog"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/clr_usage.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

The log filename identifies the runtime host. The contents can name other assemblies. Check CLR_v4.0_32, CLR_v2.0 and systemprofile too. The timestamp comes from a rewritten file and may hide earlier loads.
