---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-iis-modules"
permalink: "/en/artifacts/faramir/windows-iis-modules/"
title: "IIS modules"
description: "A global DLL declaration and enablement in an application are separate facts. Identify the site, inherited scope and application pool."
system: "Windows"
source_path: "applicationHost.config · web.config · globalModules / modules · inetpub\\history"
technique: "iis_module"
action: "get-iis-modules"
artifacts: ["windows:persistence:iis_module"]
search_ids: "CFGHISTORY globalModules w3wp.exe"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2269"
external: "https://learn.microsoft.com/en-us/iis/configuration/system.webserver/globalmodules/"
reference: "Microsoft · IIS globalModules"
related: [{"name": "IIS handler mappings", "slug": "windows-iis-handlers"}, {"name": "Explicit ASP.NET machineKey", "slug": "windows-iis-machine-key"}]
image: "/assets/images/social/faramir.png"
example: "faramir-iis"
---

A global DLL declaration and enablement in an application are separate facts. Identify the site, inherited scope and application pool.

## What to check next

The earliest retained history containing a module bounds its presence. To confirm loading, find the library in the correct w3wp.exe instance.
