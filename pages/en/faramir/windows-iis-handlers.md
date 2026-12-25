---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-iis-handlers"
permalink: "/en/artifacts/faramir/windows-iis-handlers/"
title: "IIS handler mappings"
description: "The row preserves a request pattern and its associated component. Check the path, verb and effective site configuration, including inherited sections."
system: "Windows"
source_path: "applicationHost.config · web.config · handlers / httpHandlers · scriptProcessor"
technique: "iis_handler"
action: "get-iis-handlers"
artifacts: ["windows:persistence:iis_handler"]
search_ids: "CFGHISTORY CGI ISAPI FastCGI"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2492"
external: "https://learn.microsoft.com/en-us/iis/configuration/system.webserver/handlers/"
reference: "Microsoft · IIS handlers"
related: [{"name": "IIS modules", "slug": "windows-iis-modules"}, {"name": "Explicit ASP.NET machineKey", "slug": "windows-iis-machine-key"}]
image: "/assets/images/social/faramir.png"
example: "faramir-iis"
---

The row preserves a request pattern and its associated component. Check the path, verb and effective site configuration, including inherited sections.

## What to check next

Compare the relevant interval with site logs. A matching URL still needs a trace tying that request to the handler.

In version 1.0.4 an empty current list can exclude handlers from older copies. [See the test with four IIS snapshots](/en/tools/faramir-iis/).
