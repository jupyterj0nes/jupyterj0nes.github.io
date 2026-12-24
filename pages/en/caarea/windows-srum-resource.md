---
samples: ["srum:app_resource"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-srum-resource"
permalink: "/en/artifacts/caarea/windows-srum-resource/"
title: "SRUM · AppResourceUse"
description: "Resolve the application and user IDs through the mapping table."
system: "Windows"
guide: "windows-srum"
guide_ref: "windows-srum"
source_path: "Windows\\System32\\sru\\SRUDB.dat"
artifacts: ["srum:app_resource"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/srum.rs"
external: "https://github.com/MarkBaggett/srum-dump"
reference: "srum-dump"
image: "/assets/images/social/caarea.png"
---

Resolve the application and user IDs through the mapping table. CPU and disk use place activity within an interval. Preserve that interval when reporting it.
