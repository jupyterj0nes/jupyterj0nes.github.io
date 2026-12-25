---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-wmi-subscriptions"
permalink: "/en/artifacts/faramir/windows-wmi-subscriptions/"
title: "Permanent WMI subscriptions"
description: "An isolated consumer leaves the main question open. Check for a filter and a binding connecting the two objects in the same repository version."
system: "Windows"
source_path: "wbem\\Repository\\OBJECTS.DATA · root\\subscription"
technique: "wmi_event_subscription"
action: "get-wmi-subscriptions"
artifacts: ["windows:persistence:wmi_event_subscription"]
search_ids: "WMI-Activity 5861 Sysmon 19 20 21"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/wmi.rs#L534"
external: "https://learn.microsoft.com/en-us/windows/win32/wmisdk/receiving-events-at-all-times"
reference: "Microsoft · WMI"
related: [{"name": "Scheduled tasks in TaskCache and XML", "slug": "windows-scheduled-tasks"}, {"name": "BITS jobs and notifications", "slug": "windows-bits-jobs"}]
image: "/assets/images/social/faramir.png"
execution: "windows-wmi-execution"
---

An isolated consumer leaves the main question open. Check for a filter and a binding connecting the two objects in the same repository version.

## What to check next

Sysmon 19, 20 and 21 can document registration. Look for subsequent consumer activity before reporting an execution.
