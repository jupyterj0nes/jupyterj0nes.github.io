---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-font-drivers"
permalink: "/en/artifacts/faramir/windows-font-drivers/"
title: "Font drivers"
description: "This branch registers drivers. An inventory of installed typefaces answers a different question."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Font Drivers"
technique: "font_driver"
action: "get-font-drivers"
artifacts: ["windows:persistence:font_driver"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L152"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Codecs and media drivers", "slug": "windows-codec-drivers"}]
image: "/assets/images/social/faramir.png"
---

This branch registers drivers. An inventory of installed typefaces answers a different question.

## What to check next

Resolve the library on the original volume and check its origin against printing or design software.
