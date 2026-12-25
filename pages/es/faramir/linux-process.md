---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-process"
permalink: "/es/artifacts/faramir/linux-process/"
title: "Procesos observados en la captura"
description: "Una ruta temporal o una imagen marcada como borrada describe el estado de un proceso durante la recogida. También puede ocurrir tras una actualización legítima."
system: "Linux"
source_path: "/proc · exe · cmdline"
technique: "linux:process"
action: "get-linux-persistence"
artifacts: ["linux:process:deleted_binary_in_memory", "linux:process:temp_path_execution"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/proc.rs#L56"
external: "https://man7.org/linux/man-pages/man5/proc_pid_exe.5.html"
reference: "proc_pid_exe(5)"
related: [{"name": "Rastros de archivos en el diario ext4", "slug": "linux-file"}]
image: "/assets/images/social/faramir.png"
execution: "linux-auditd-execve"
---

Una ruta temporal o una imagen marcada como borrada describe el estado de un proceso durante la recogida. También puede ocurrir tras una actualización legítima.

## Qué contrastar

Conserva la hora de adquisición, el PID y el arranque. Busca por separado qué mecanismo podría volver a iniciarlo.
