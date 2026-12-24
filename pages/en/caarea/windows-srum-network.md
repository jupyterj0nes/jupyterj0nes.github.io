---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-srum-network"
permalink: "/en/artifacts/caarea/windows-srum-network/"
title: "SRUM · NetworkDataUsage"
description: "Check the direction of traffic and the interface."
system: "Windows"
guide: "windows-srum"
guide_ref: "windows-srum"
source_path: "SRUDB.dat · Network Data Usage"
artifacts: ["srum:network_usage"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/srum.rs"
external: "https://github.com/MarkBaggett/srum-dump"
reference: "srum-dump"
image: "/assets/images/social/caarea.png"
---

Check the direction of traffic and the interface. A high outbound byte count helps prioritize an application. Identifying a destination requires network telemetry covering that interval.
