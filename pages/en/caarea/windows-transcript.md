---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-transcript"
permalink: "/en/artifacts/caarea/windows-transcript/"
title: "Start-Transcript"
description: "The header distinguishes the user from the run-as context."
system: "Windows"
guide: "windows-powershell-execution-logs"
guide_ref: "windows-powershell-execution-logs"
source_path: "PowerShell_transcript.*.txt"
artifacts: ["powershell:transcript:start", "powershell:transcript"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/transcript.rs"
external: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.host/start-transcript"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

The header distinguishes the user from the run-as context. CAAREA estimates the UTC offset using local text times and file mtime. If copying changed mtime, check the zone warning and corroborate the PID with 4688.
