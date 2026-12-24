---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-proc-exe"
permalink: "/en/artifacts/caarea/linux-proc-exe/"
title: "UAC · /proc/PID/exe"
description: "An update can leave the old executable open and marked deleted."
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

An update can leave the old executable open and marked deleted. The row uses the collection file’s timestamp. Check ps and package updates against the PID before attributing the deletion.
