---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-codec-drivers"
permalink: "/en/artifacts/faramir/windows-codec-drivers/"
title: "Codecs and media drivers"
description: "The value name identifies a driver type. A media package can install several entries together."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Drivers32"
technique: "codec_or_media_driver"
action: "get-codec-drivers"
artifacts: ["windows:persistence:codec_or_media_driver"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L130"
external: "https://learn.microsoft.com/en-us/windows/win32/multimedia/video-compression-manager"
reference: "Microsoft · Video codecs"
related: [{"name": "Font drivers", "slug": "windows-font-drivers"}]
image: "/assets/images/social/faramir.png"
---

The value name identifies a driver type. A media package can install several entries together.

## What to check next

Compare package architecture and version. Check module loads in the application that opened the media file.
