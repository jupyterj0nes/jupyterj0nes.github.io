---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-application-shims"
permalink: "/en/artifacts/faramir/windows-application-shims/"
title: "Application compatibility databases"
description: "One row can describe an SDB database and another its associated executable. Retain the identifier and path to reconstruct the relationship."
system: "Windows"
source_path: "AppCompatFlags\\InstalledSDB / Custom"
technique: "application_shim_database"
action: "get-application-shims"
artifacts: ["windows:persistence:application_shim_database"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L37"
external: "https://learn.microsoft.com/en-us/windows/deployment/planning/compatibility-fixes-for-windows-8-windows-7-and-windows-vista"
reference: "Microsoft · Application compatibility"
related: [{"name": "Telemetry controller", "slug": "windows-telemetry-controller"}]
image: "/assets/images/social/faramir.png"
---

One row can describe an SDB database and another its associated executable. Retain the identifier and path to reconstruct the relationship.

## What to check next

Check the file against the organization’s compatibility deployment and date use of the application separately.
