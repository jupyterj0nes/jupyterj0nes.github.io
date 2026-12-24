---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-recentapps"
permalink: "/es/artifacts/caarea/windows-recentapps/"
title: "RecentApps"
description: "Comprueba la versión de Windows antes de dar por perdida esta clave."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Search\\RecentApps"
artifacts: ["registry:recentapps"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Comprueba la versión de Windows antes de dar por perdida esta clave. Cuando exista, relaciona el identificador de aplicación con los elementos recientes de ese perfil y conserva el campo de tiempo original.
