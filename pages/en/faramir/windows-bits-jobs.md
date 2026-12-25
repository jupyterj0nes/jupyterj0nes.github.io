---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-bits-jobs"
permalink: "/en/artifacts/faramir/windows-bits-jobs/"
title: "BITS jobs and notifications"
description: "A transfer and a notification program are distinct parts of a job. Group by job ID and owner when available."
system: "Windows"
source_path: "Microsoft\\Network\\Downloader · qmgr.db / qmgr0.dat / qmgr1.dat"
technique: "bits_job"
action: "get-bits-jobs"
artifacts: ["windows:persistence:bits_job"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/bits.rs#L505"
external: "https://learn.microsoft.com/en-us/windows/win32/bits/life-cycle-of-a-bits-job"
reference: "Microsoft · BITS"
related: [{"name": "Scheduled tasks in TaskCache and XML", "slug": "windows-scheduled-tasks"}, {"name": "Permanent WMI subscriptions", "slug": "windows-wmi-subscriptions"}]
image: "/assets/images/social/faramir.png"
execution: "windows-other-execution-events"
---

A transfer and a notification program are distinct parts of a job. Group by job ID and owner when available.

## What to check next

Compare state with the BITS operational log and local file. A row from an old page can belong to a job already removed.
