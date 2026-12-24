---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-wordwheelquery"
permalink: "/es/artifacts/caarea/windows-wordwheelquery/"
title: "WordWheelQuery"
description: "Un nombre en el historial de búsqueda puede corresponder a un fichero que nunca se encontró."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\WordWheelQuery"
artifacts: ["registry:wordwheelquery"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Un nombre en el historial de búsqueda puede corresponder a un fichero que nunca se encontró. Usa el término para buscar variantes en la MFT. Revisa RecentDocs para comprobar si hubo interacción posterior.
