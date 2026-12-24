---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-appcompat-layers"
permalink: "/es/artifacts/caarea/windows-appcompat-layers/"
title: "AppCompatFlags · Layers"
description: "Antes de atribuir el cambio, averigua si la capa se aplicó a un perfil o a toda la máquina."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "SOFTWARE / NTUSER.DAT · AppCompatFlags\\Layers"
artifacts: ["registry:appcompat:layers"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Antes de atribuir el cambio, averigua si la capa se aplicó a un perfil o a toda la máquina. La ruta describe el programa al que se aplicaría la opción. Comprueba su inicio por separado.
