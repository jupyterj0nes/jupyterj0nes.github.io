---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-service-dlls"
permalink: "/en/artifacts/faramir/windows-service-dlls/"
title: "Service DLL"
description: "Two unrelated services can both point at svchost.exe. Take the service name from the registry path and retain its associated DLL."
system: "Windows"
source_path: "SYSTEM · Services · Parameters\\ServiceDll / ServiceDll"
technique: "servicedll_hijacking"
action: "get-service-dlls"
artifacts: ["windows:persistence:servicedll_hijacking"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1392"
external: "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
reference: "Microsoft · Service Control Manager"
related: [{"name": "Windows service ImagePath", "slug": "windows-services"}, {"name": "Service recovery commands", "slug": "windows-service-failure-command"}, {"name": "Performance counter libraries", "slug": "windows-performance-counter-dlls"}, {"name": "MSDTC Oracle libraries", "slug": "windows-msdtc-libraries"}]
image: "/assets/images/social/faramir.png"
---

Two unrelated services can both point at svchost.exe. Take the service name from the registry path and retain its associated DLL.

## What to check next

Identify the host process instance in the capture and check for a module load within that PID’s lifetime and boot.
