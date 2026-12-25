---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-services"
permalink: "/en/artifacts/faramir/windows-services/"
title: "Windows service ImagePath"
description: "Record the service’s internal name. Its display name can change with language and its executable may be shared."
system: "Windows"
source_path: "SYSTEM · ControlSet · Services · ImagePath"
technique: "windows_service"
action: "get-windows-services"
artifacts: ["windows:persistence:windows_service"]
search_ids: "Service Control Manager 7045 4697"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1585"
external: "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
reference: "Microsoft · Service Control Manager"
related: [{"name": "Service DLL", "slug": "windows-service-dlls"}, {"name": "Service recovery commands", "slug": "windows-service-failure-command"}, {"name": "Performance counter libraries", "slug": "windows-performance-counter-dlls"}, {"name": "Windows time providers", "slug": "windows-time-providers"}]
image: "/assets/images/social/faramir.png"
clip: "s404-services"
execution: "windows-services-execution"
example: "faramir-public-evidence"
---

Record the service’s internal name. Its display name can change with language and its executable may be shared.

## What to check next

Check the active ControlSet. Events 7045 or 4697 document installation. Pair a state change with the process image actually created.
