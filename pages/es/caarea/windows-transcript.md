---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-transcript"
permalink: "/es/artifacts/caarea/windows-transcript/"
title: "Start-Transcript"
description: "La cabecera distingue al usuario del contexto de ejecución."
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

La cabecera distingue al usuario del contexto de ejecución. CAAREA estima el desfase horario comparando la hora local del texto con la última escritura del fichero. Si la copia alteró el mtime, revisa el aviso de zona y contrasta el PID con 4688.
