---
samples: ["registry:profile_logoff", "registry:profile_logon"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-profile"
permalink: "/es/artifacts/caarea/windows-profile/"
title: "ProfileList"
description: "Usa el SID para unir el perfil con otros artefactos."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "SOFTWARE · Microsoft\\Windows NT\\CurrentVersion\\ProfileList"
artifacts: ["registry:profile_logon", "registry:profile_logoff"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Usa el SID para unir el perfil con otros artefactos. Las horas de carga y descarga ayudan a acotar la ventana. Comprueba el tipo de sesión en Security antes de atribuir presencia física.
