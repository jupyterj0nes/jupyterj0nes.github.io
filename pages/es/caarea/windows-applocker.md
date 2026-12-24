---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-applocker"
permalink: "/es/artifacts/caarea/windows-applocker/"
title: "AppLocker"
description: "Empieza por el modo de la política."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Microsoft-Windows-AppLocker · EXE and DLL / MSI and Script"
search_ids: "8002 8003 8004 8005 8006 8007 8020 8021 8022"
artifacts: ["evtx:applocker:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/applocker/using-event-viewer-with-applocker"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Empieza por el modo de la política. Un 8003 describe lo que se habría bloqueado en modo efectivo. Un 8004 documenta el bloqueo. Para saber si hubo otra ejecución busca un inicio independiente.
