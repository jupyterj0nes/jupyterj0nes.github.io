---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-psreadline"
permalink: "/es/artifacts/caarea/windows-psreadline/"
title: "PSReadLine"
description: "Conserva el orden de las líneas y el perfil."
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

Conserva el orden de las líneas y el perfil. El historial normal carece de fecha individual por comando. Para fechar una línea busca la transcripción o el evento de un proceso hijo con esos argumentos.
