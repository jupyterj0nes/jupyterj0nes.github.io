---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-srum-timeline"
permalink: "/en/artifacts/caarea/windows-srum-timeline/"
title: "SRUM · AppTimeline"
description: "When the table is present, inspect start time and duration by application."
system: "Windows"
guide: "windows-srum"
guide_ref: "windows-srum"
source_path: "SRUDB.dat · App Timeline"
artifacts: ["srum:app_timeline"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/srum.rs"
external: "https://github.com/MarkBaggett/srum-dump"
reference: "srum-dump"
image: "/assets/images/social/caarea.png"
---

When the table is present, inspect start time and duration by application. The same program can also appear in resource and network tables. Join by identifier before totaling records from different providers.
