---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-clr-usagelogs"
permalink: "/es/artifacts/caarea/windows-clr-usagelogs/"
title: ".NET CLR · UsageLogs"
description: "El nombre del log identifica al anfitrión del runtime."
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

El nombre del log identifica al anfitrión del runtime. El contenido puede identificar ensamblados distintos. Revisa también CLR_v4.0_32, CLR_v2.0 y systemprofile. La hora procede del fichero reescrito y puede ocultar cargas anteriores.
