---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-compatibility"
permalink: "/en/artifacts/caarea/windows-compatibility/"
title: "Application Experience · PCA"
description: "Read the provider as well as the number."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Application.evtx · Application Experience / SideBySide"
artifacts: ["evtx:appexp:500", "evtx:pca:17", "evtx:sidebyside:33"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Read the provider as well as the number. A SideBySide manifest error can prevent startup. Check the path against PCA files and application events.
