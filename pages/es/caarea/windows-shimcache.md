---
samples: ["registry:shimcache"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-shimcache"
permalink: "/es/artifacts/caarea/windows-shimcache/"
title: "AppCompatCache"
description: "La fecha del ejecutable puede ser anterior a la instalación del sistema."
system: "Windows"
guide: "windows-shimcache-appcompatcache"
guide_ref: "windows-shimcache-appcompatcache"
source_path: "SYSTEM · ControlSet…\\Control\\Session Manager\\AppCompatCache"
artifacts: ["registry:shimcache"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/AppCompatCacheParser"
reference: "AppCompatCacheParser"
image: "/assets/images/social/caarea.png"
---

La fecha del ejecutable puede ser anterior a la instalación del sistema. Comprueba qué campo leyó el parser y busca la ruta en el diario USN. Para dar una hora de inicio hacen falta datos adicionales, especialmente en Windows modernos.
