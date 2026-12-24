---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-lsa"
permalink: "/es/artifacts/caarea/windows-lsa/"
title: "Security 4611"
description: "Revisa el nombre del proceso de inicio de sesión registrado y compáralo con otros arranques de la misma versión."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Security.evtx · LogonProcessName"
artifacts: ["evtx:4611"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Revisa el nombre del proceso de inicio de sesión registrado y compáralo con otros arranques de la misma versión. La hora registra el alta ante LSA. Busca la creación del proceso por separado.
