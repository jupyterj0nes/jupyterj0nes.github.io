---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-security-4689"
permalink: "/es/artifacts/caarea/windows-security-4689/"
title: "Security 4689"
description: "Busca el último inicio compatible en el mismo arranque del sistema."
system: "Windows"
guide: "windows-4688-process-creation"
guide_ref: "windows-4688-process-creation"
source_path: "Security.evtx · ProcessId / Status"
artifacts: ["evtx:4689"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4689"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Busca el último inicio compatible en el mismo arranque del sistema. Si el PID se reutilizó, atribuir la salida a la primera coincidencia puede alargar artificialmente la vida del proceso.
