---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-telemetry-controller"
permalink: "/en/artifacts/faramir/windows-telemetry-controller/"
title: "Telemetry controller"
description: "Keep the subkey name with the complete command. A controller name can resemble other compatibility components."
system: "Windows"
source_path: "AppCompatFlags\\TelemetryController · Command"
technique: "telemetry_controller_command"
action: "get-telemetry-controller"
artifacts: ["windows:persistence:telemetry_controller_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L105"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Application compatibility databases", "slug": "windows-application-shims"}]
image: "/assets/images/social/faramir.png"
---

Keep the subkey name with the complete command. A controller name can resemble other compatibility components.

## What to check next

Compare against the same Windows build and look for the associated appraisal task’s history.
