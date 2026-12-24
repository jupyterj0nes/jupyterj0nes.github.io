---
samples: ["evtx:7031", "evtx:7036", "evtx:7040"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-service-state"
permalink: "/en/artifacts/caarea/windows-service-state/"
title: "Service Control Manager · 7036"
description: "A 7036 entry can report either a start or a stop."
system: "Windows"
guide: "windows-services-execution"
guide_ref: "windows-services-execution"
source_path: "System.evtx · Service Control Manager"
artifacts: ["evtx:7036", "evtx:7031", "evtx:7034", "evtx:7000", "evtx:7009", "evtx:7040"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

A 7036 entry can report either a start or a stop. Read the recorded state and check for errors or retries. A shared service may start inside an existing process.
