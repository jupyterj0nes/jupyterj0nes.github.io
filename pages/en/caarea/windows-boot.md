---
samples: ["evtx:1074", "evtx:12", "evtx:4608"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-boot"
permalink: "/en/artifacts/caarea/windows-boot/"
title: "Kernel-General · Security 4608"
description: "A reboot breaks PID continuity."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "System.evtx / Security.evtx"
artifacts: ["evtx:12", "evtx:4608", "evtx:1074"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

A reboot breaks PID continuity. Event 1074 records a shutdown request. Verify the next boot with the kernel marker or Security 4608.
