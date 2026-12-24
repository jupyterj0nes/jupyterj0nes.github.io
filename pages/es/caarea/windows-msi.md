---
samples: ["evtx:msi:1033", "evtx:msi:1040", "evtx:msi:11707", "evtx:msi:11724"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-msi"
permalink: "/es/artifacts/caarea/windows-msi/"
title: "MsiInstaller"
description: "Busca la transacción y su resultado antes de informar de una instalación."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Application.evtx · MsiInstaller"
search_ids: "1033 1034 11707 11724 1040 11708"
artifacts: ["evtx:msi:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/msi/event-logging"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Busca la transacción y su resultado antes de informar de una instalación. Un inicio 1040 puede acabar en error 11708. Distingue el proceso instalador del producto instalado.
