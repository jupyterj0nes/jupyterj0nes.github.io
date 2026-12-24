---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-muicache"
permalink: "/es/artifacts/caarea/windows-muicache/"
title: "MuiCache"
description: "Una descripción reconocible puede pertenecer a un fichero con otro nombre."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "UsrClass.dat · Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache"
artifacts: ["registry:muicache"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Una descripción reconocible puede pertenecer a un fichero con otro nombre. Extrae primero la ruta del valor y comprueba la firma y el hash de la copia recuperada. El texto de presentación procede de metadatos.
