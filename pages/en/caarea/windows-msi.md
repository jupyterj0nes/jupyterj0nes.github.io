---
samples: ["evtx:msi:1033", "evtx:msi:1040", "evtx:msi:11707", "evtx:msi:11724"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-msi"
permalink: "/en/artifacts/caarea/windows-msi/"
title: "MsiInstaller"
description: "Check the transaction outcome before reporting an installation."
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

Check the transaction outcome before reporting an installation. A 1040 start can end in failure 11708. Distinguish the installer process from the installed product.
