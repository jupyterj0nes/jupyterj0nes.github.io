---
samples: ["evtx:1001"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-app-error"
permalink: "/en/artifacts/caarea/windows-app-error/"
title: "Application Error · 1000 / 1001"
description: "Match the fault and report using the identifier, application name and time."
system: "Windows"
guide: "windows-wer-crash-reports"
guide_ref: "windows-wer-crash-reports"
source_path: "Application.evtx · Application Error / Windows Error Reporting"
artifacts: ["evtx:1000", "evtx:1001"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/wer/windows-error-reporting"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Match the fault and report using the identifier, application name and time. A report may be created after the fault. Preserve both times when they differ.
