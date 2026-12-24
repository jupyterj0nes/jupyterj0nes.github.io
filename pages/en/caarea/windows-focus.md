---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-focus"
permalink: "/en/artifacts/caarea/windows-focus/"
title: "ActivitiesCache · Focus"
description: "Focus seconds measure foreground time."
system: "Windows"
guide: "windows-timeline-activitiescache"
guide_ref: "windows-timeline-activitiescache"
source_path: "ActivitiesCache.db · Activity"
artifacts: ["timeline:focus"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/timeline.rs"
external: "https://github.com/EricZimmerman/WxTCmd"
reference: "WxTCmd"
image: "/assets/images/social/caarea.png"
---

Focus seconds measure foreground time. A background application may continue working for hours. Derive process lifetime from creation and exit evidence instead.
