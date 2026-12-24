---
samples: ["evtx:1074", "evtx:12", "evtx:4608"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-boot"
permalink: "/es/artifacts/caarea/windows-boot/"
title: "Kernel-General · Security 4608"
description: "Un reinicio rompe la continuidad de los PID."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "System.evtx / Security.evtx"
artifacts: ["evtx:12", "evtx:4608", "evtx:1074"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Un reinicio rompe la continuidad de los PID. El 1074 aporta la solicitud de apagado. Para delimitar el siguiente arranque confirma la marca del kernel o el 4608.
