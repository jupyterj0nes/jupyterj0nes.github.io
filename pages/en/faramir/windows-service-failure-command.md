---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-service-failure-command"
permalink: "/en/artifacts/faramir/windows-service-failure-command/"
title: "Service recovery commands"
description: "A familiar service executable can have a separate recovery command. Preserve both paths."
system: "Windows"
source_path: "Services · FailureCommand / FailureActions"
technique: "service_failure_command"
action: "get-service-failure-command"
artifacts: ["windows:persistence:service_failure_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L596"
external: "https://learn.microsoft.com/en-us/windows/win32/api/winsvc/ns-winsvc-service_failure_actionsw"
reference: "Microsoft · Service failure actions"
related: [{"name": "Service DLL", "slug": "windows-service-dlls"}, {"name": "Windows service ImagePath", "slug": "windows-services"}, {"name": "Performance counter libraries", "slug": "windows-performance-counter-dlls"}]
image: "/assets/images/social/faramir.png"
---

A familiar service executable can have a separate recovery command. Preserve both paths.

## What to check next

Compare the configured recovery sequence with Service Control Manager failures before attributing a second program launch.
