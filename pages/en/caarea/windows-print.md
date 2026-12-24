---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-print"
permalink: "/en/artifacts/caarea/windows-print/"
title: "PrintService"
description: "Distinguish a driver addition from a module load failure."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Microsoft-Windows-PrintService · 316 / 808"
search_ids: "316 808"
artifacts: ["evtx:print:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Distinguish a driver addition from a module load failure. Check the file version on disk and look for a later load before reporting successful initialization.
