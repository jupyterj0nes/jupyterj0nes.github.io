---
samples: ["evtx:104", "evtx:1102"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-log-clearing"
permalink: "/es/artifacts/caarea/windows-log-clearing/"
title: "EventLog · 1102 / 104"
description: "Anota qué canal se limpió y en qué momento."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Security.evtx / System.evtx"
artifacts: ["evtx:1102", "evtx:104"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-1102"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Anota qué canal se limpió y en qué momento. Comprueba copias de sombra y registros reenviados antes de interpretar el silencio anterior. Conserva el origen de cada copia.
