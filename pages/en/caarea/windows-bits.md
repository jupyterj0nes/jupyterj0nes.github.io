---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-bits"
permalink: "/en/artifacts/caarea/windows-bits/"
title: "BITS Client"
description: "Follow the job identifier across retries."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Microsoft-Windows-Bits-Client/Operational"
search_ids: "3 4 59 60"
artifacts: ["evtx:bits:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/bits/about-bits"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Follow the job identifier across retries. Compare the URL with the local path and verify file arrival on NTFS. Check execution independently.
