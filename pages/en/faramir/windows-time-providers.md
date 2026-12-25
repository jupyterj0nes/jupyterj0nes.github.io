---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-time-providers"
permalink: "/en/artifacts/faramir/windows-time-providers/"
title: "Windows time providers"
description: "A guest VM and a physical server can use different providers. Identify the hypervisor before interpreting a difference."
system: "Windows"
source_path: "Services\\W32Time\\TimeProviders · DllName"
technique: "time_provider_dll"
action: "get-time-providers"
artifacts: ["windows:persistence:time_provider_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1910"
external: "https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings"
reference: "Microsoft · Windows Time service"
related: [{"name": "Windows service ImagePath", "slug": "windows-services"}]
image: "/assets/images/social/faramir.png"
---

A guest VM and a physical server can use different providers. Identify the hypervisor before interpreting a difference.

## What to check next

Review provider status and time synchronization records. Record any clock skew affecting the case timeline.
