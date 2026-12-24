---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-activity"
permalink: "/es/artifacts/caarea/windows-activity/"
title: "ActivitiesCache · Activity"
description: "Sigue el identificador de aplicación y el URI del documento."
system: "Windows"
guide: "windows-timeline-activitiescache"
guide_ref: "windows-timeline-activitiescache"
source_path: "ActivitiesCache.db · Activity / ActivityOperation"
artifacts: ["timeline:activity"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/timeline.rs"
external: "https://github.com/EricZimmerman/WxTCmd"
reference: "WxTCmd"
image: "/assets/images/social/caarea.png"
---

Sigue el identificador de aplicación y el URI del documento. Comprueba el dispositivo de origen si hubo sincronización. Una misma actividad puede quedar pendiente en ActivityOperation y aparecer en la tabla principal.
