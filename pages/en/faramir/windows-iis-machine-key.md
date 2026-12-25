---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-iis-machine-key"
permalink: "/en/artifacts/faramir/windows-iis-machine-key/"
title: "Explicit ASP.NET machineKey"
description: "Faramir reports which fields contain explicit material and their lengths. A web farm may share settings by design. Keep the contents out of the report."
system: "Windows"
source_path: "system.web · machineKey · web.config / applicationHost.config"
technique: "iis_machine_key"
action: "get-iis-machine-key"
artifacts: ["windows:persistence:iis_machine_key"]
search_ids: "validationKey decryptionKey"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2499"
external: "https://learn.microsoft.com/en-us/dotnet/api/system.web.configuration.machinekeysection"
reference: "Microsoft · MachineKeySection"
related: [{"name": "IIS modules", "slug": "windows-iis-modules"}, {"name": "IIS handler mappings", "slug": "windows-iis-handlers"}]
image: "/assets/images/social/faramir.png"
example: "faramir-iis"
---

Faramir reports which fields contain explicit material and their lengths. A web farm may share settings by design. Keep the contents out of the report.

## What to check next

Identify the configuration scope and version. This row describes a setting. It cannot establish access, disclosure or code execution on its own.
