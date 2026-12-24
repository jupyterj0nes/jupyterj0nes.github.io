---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-sysinternals"
permalink: "/es/artifacts/caarea/windows-sysinternals/"
title: "Sysinternals · EulaAccepted"
description: "La aceptación de licencia puede estar preconfigurada."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Software\\Sysinternals"
artifacts: ["registry:sysinternals"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

La aceptación de licencia puede estar preconfigurada. Revisa el nombre de la herramienta y busca la imagen en Prefetch o Sysmon. La fecha de escritura de la clave puede cambiar sin una nueva ejecución.
