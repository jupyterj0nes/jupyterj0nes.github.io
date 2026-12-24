---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-jumplist-custom"
permalink: "/es/artifacts/caarea/windows-jumplist-custom/"
title: "Jump Lists · CustomDestinations"
description: "La propia aplicación decide qué publica en la lista."
system: "Windows"
guide: "windows-jump-lists-lnk"
guide_ref: "windows-jump-lists-lnk"
source_path: "Recent\\CustomDestinations\\*.customDestinations-ms"
artifacts: ["jumplist:custom"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/jumplists.rs"
external: "https://github.com/EricZimmerman/JLECmd"
reference: "JLECmd"
image: "/assets/images/social/caarea.png"
---

La propia aplicación decide qué publica en la lista. Una tarea fija puede estar ahí antes del primer clic. Extrae el destino y los argumentos del LNK incrustado y busca una creación de proceso coincidente.
