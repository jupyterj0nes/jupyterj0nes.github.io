---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-compatibility"
permalink: "/es/artifacts/caarea/windows-compatibility/"
title: "Application Experience · PCA"
description: "Lee el proveedor además del número."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Application.evtx · Application Experience / SideBySide"
artifacts: ["evtx:appexp:500", "evtx:pca:17", "evtx:sidebyside:33"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Lee el proveedor además del número. Un error de manifiesto SideBySide puede impedir el arranque. Cruza la ruta con los ficheros PCA y los eventos de la aplicación.
