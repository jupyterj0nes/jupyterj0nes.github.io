---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-ipc"
permalink: "/es/artifacts/caarea/windows-ipc/"
title: "Security 5145 · IPC$"
description: "Identifica la tubería y revisa el resultado de la comprobación de acceso."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Security.evtx · RelativeTargetName"
artifacts: ["evtx:5145"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-5145"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Identifica la tubería y revisa el resultado de la comprobación de acceso. Para atribuir una acción remota busca después los eventos del servicio o de la tarea en el equipo de destino.
