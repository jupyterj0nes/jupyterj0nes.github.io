---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-userassist"
permalink: "/es/artifacts/caarea/windows-userassist/"
title: "UserAssist"
description: "Una ruta codificada en ROT13 puede empezar por un GUID de carpeta conocida."
system: "Windows"
guide: "windows-userassist"
guide_ref: "windows-userassist"
source_path: "NTUSER.DAT · Explorer\\UserAssist\\{GUID}\\Count"
artifacts: ["registry:userassist"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Una ruta codificada en ROT13 puede empezar por un GUID de carpeta conocida. Resuelve el GUID en el perfil correcto y comprueba el contador y la última ejecución. Las aplicaciones lanzadas desde una consola pueden quedar fuera.
