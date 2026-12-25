---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-process"
permalink: "/en/artifacts/faramir/linux-process/"
title: "Processes seen at collection"
description: "A temporary path or an executable marked deleted describes process state at collection. A legitimate upgrade can produce the same observation."
system: "Linux"
source_path: "/proc · exe · cmdline"
technique: "linux:process"
action: "get-linux-persistence"
artifacts: ["linux:process:deleted_binary_in_memory", "linux:process:temp_path_execution"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/proc.rs#L56"
external: "https://man7.org/linux/man-pages/man5/proc_pid_exe.5.html"
reference: "proc_pid_exe(5)"
related: [{"name": "File traces in the ext4 journal", "slug": "linux-file"}]
image: "/assets/images/social/faramir.png"
execution: "linux-auditd-execve"
---

A temporary path or an executable marked deleted describes process state at collection. A legitimate upgrade can produce the same observation.

## What to check next

Retain acquisition time, PID and boot identity. Investigate separately what might start that process again.
