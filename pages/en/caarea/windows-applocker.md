---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-applocker"
permalink: "/en/artifacts/caarea/windows-applocker/"
title: "AppLocker"
description: "Check policy mode first."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Microsoft-Windows-AppLocker · EXE and DLL / MSI and Script"
search_ids: "8002 8003 8004 8005 8006 8007 8020 8021 8022"
artifacts: ["evtx:applocker:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/applocker/using-event-viewer-with-applocker"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Check policy mode first. Event 8003 records what enforcement would have blocked. Event 8004 records a block. Look for a separate process start to investigate a later launch.
