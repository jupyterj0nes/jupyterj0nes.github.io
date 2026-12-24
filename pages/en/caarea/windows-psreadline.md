---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-psreadline"
permalink: "/en/artifacts/caarea/windows-psreadline/"
title: "PSReadLine"
description: "Preserve line order and profile."
system: "Windows"
guide: "windows-powershell-execution-logs"
guide_ref: "windows-powershell-execution-logs"
source_path: "PSReadLine\\ConsoleHost_history.txt"
artifacts: ["powershell:history"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/psreadline.rs"
external: "https://learn.microsoft.com/en-us/powershell/module/psreadline/about/about_psreadline"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Preserve line order and profile. Standard history has no timestamp per command. To date a line, look for a transcript or a child process event containing those arguments.
