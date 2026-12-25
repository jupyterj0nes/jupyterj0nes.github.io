---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-performance-counter-dlls"
permalink: "/en/artifacts/faramir/windows-performance-counter-dlls/"
title: "Performance counter libraries"
description: "Associate the Performance subkey with its parent service. The counter library can differ from the service binary."
system: "Windows"
source_path: "Services\\Performance · Library / Open / Collect / Close"
technique: "performance_counter_dll"
action: "get-performance-counter-dlls"
artifacts: ["windows:persistence:performance_counter_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L175"
external: "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
reference: "Microsoft · Service Control Manager"
related: [{"name": "Service DLL", "slug": "windows-service-dlls"}, {"name": "Windows service ImagePath", "slug": "windows-services"}, {"name": "Service recovery commands", "slug": "windows-service-failure-command"}]
image: "/assets/images/social/faramir.png"
---

Associate the Performance subkey with its parent service. The counter library can differ from the service binary.

## What to check next

Check the monitoring packages installed and review Perflib records for that library.
