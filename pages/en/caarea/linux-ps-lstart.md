---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-ps-lstart"
permalink: "/en/artifacts/caarea/linux-ps-lstart/"
title: "UAC · ps lstart"
description: "Start time comes from lstart."
system: "Linux"
guide: "linux-process-accounting-pacct"
guide_ref: "linux-process-accounting-pacct"
source_path: "ps -axo … lstart …"
search_ids: "ps -axo lstart"
artifacts: ["linux:process:ps_lstart"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/proc.rs"
external: "https://man7.org/linux/man-pages/man1/ps.1.html"
reference: "ps.1"
image: "/assets/images/social/caarea.png"
---

Start time comes from lstart. Verify the host zone and collection time. Only processes still alive at collection appear. Short-lived processes may already have exited.
