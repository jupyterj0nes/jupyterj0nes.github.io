---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-print-processors"
permalink: "/en/artifacts/faramir/windows-print-processors/"
title: "Print processors"
description: "The path includes the print environment. A server may retain multiple architectures and retired driver registrations."
system: "Windows"
source_path: "Control\\Print\\Environments · Print Processors · Driver"
technique: "print_processor_dll"
action: "get-print-processors"
artifacts: ["windows:persistence:print_processor_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L76"
external: "https://learn.microsoft.com/en-us/windows-hardware/drivers/print/introduction-to-print-processors"
reference: "Microsoft · Print processors"
related: [{"name": "Print monitors", "slug": "windows-print-monitors"}]
image: "/assets/images/social/faramir.png"
---

The path includes the print environment. A server may retain multiple architectures and retired driver registrations.

## What to check next

Match the DLL to its driver package and the queues using that processor at the relevant time.
