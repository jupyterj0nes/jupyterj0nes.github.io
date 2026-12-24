---
samples: ["evtx:7045"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-service-install"
permalink: "/es/artifacts/caarea/windows-service-install/"
title: "Service Control Manager · 7045 / 4697"
description: "Agrupa por nombre de servicio y equipo."
system: "Windows"
guide: "windows-services-execution"
guide_ref: "windows-services-execution"
source_path: "System.evtx · Security.evtx"
artifacts: ["evtx:7045", "evtx:4697"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4697"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Agrupa por nombre de servicio y equipo. El mismo alta puede dejar dos eventos. Distingue la cuenta que instaló el servicio de la configurada para ejecutarlo y busca un cambio de estado posterior.
