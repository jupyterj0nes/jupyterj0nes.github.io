---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-proc-exe"
permalink: "/es/artifacts/caarea/linux-proc-exe/"
title: "UAC · /proc/PID/exe"
description: "Una actualización puede dejar un ejecutable anterior abierto y marcado como eliminado."
system: "Linux"
guide: "linux-process-accounting-pacct"
guide_ref: "linux-process-accounting-pacct"
source_path: "running_processes_full_paths.txt"
artifacts: ["linux:process:deleted_binary_in_memory", "linux:process:temp_path_execution"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/proc.rs"
external: "https://github.com/tclahr/uac"
reference: "uac"
image: "/assets/images/social/caarea.png"
---

Una actualización puede dejar un ejecutable anterior abierto y marcado como eliminado. La hora de la fila procede del fichero de recogida. Cruza el PID con ps y las actualizaciones antes de atribuir el borrado.
