---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-rdp-client"
permalink: "/es/artifacts/caarea/windows-rdp-client/"
title: "RDP · Terminal Server Client"
description: "La sugerencia de usuario que guarda el cliente es una pista para buscar la sesión."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Microsoft\\Terminal Server Client\\Servers"
artifacts: ["registry:rdp_client"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

La sugerencia de usuario que guarda el cliente es una pista para buscar la sesión. Contrasta el servidor y la cuenta con registros del destino antes de describir un inicio de sesión remoto correcto.
