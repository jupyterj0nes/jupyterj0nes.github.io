---
samples: ["wer"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-wer"
permalink: "/en/artifacts/caarea/windows-wer/"
title: "Windows Error Reporting"
description: "Inspect AppPath, event type and faulting module."
system: "Windows"
guide: "windows-wer-crash-reports"
guide_ref: "windows-wer-crash-reports"
source_path: "ReportArchive / ReportQueue · Report.wer"
artifacts: ["wer"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/wer.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/wer/windows-error-reporting"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Inspect AppPath, event type and faulting module. Check whether the queue and archive contain copies of the same report. Quote the incident time when available.
