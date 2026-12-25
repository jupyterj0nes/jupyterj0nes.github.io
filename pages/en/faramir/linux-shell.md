---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-shell"
permalink: "/en/artifacts/faramir/linux-shell/"
title: "Shell startup files"
description: "The suffix describes the pattern Faramir recognized on a line. The reader selects indicators and leaves out the rest of the file."
system: "Linux"
source_path: "/etc/profile · /etc/profile.d · ~/.profile · ~/.bashrc · ~/.zshrc"
technique: "linux:shell"
action: "get-linux-persistence"
artifacts: ["linux:shell:background_execution", "linux:shell:base64_encoded_payload", "linux:shell:bash_socket_reverse_shell", "linux:shell:credential_harvesting_alias", "linux:shell:credential_harvesting_function", "linux:shell:curl_piped_or_download_exec", "linux:shell:history_tampering", "linux:shell:interactive_shell_spawn", "linux:shell:library_preload_hook", "linux:shell:netcat_network_execution", "linux:shell:one_liner_interpreter_payload", "linux:shell:path_environment_hijack", "linux:shell:temp_directory_script_execution", "linux:shell:tool_shadowing_alias", "linux:shell:unusual_location_execution", "linux:shell:wget_piped_or_download_exec"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/profiles.rs#L9"
external: "https://man7.org/linux/man-pages/man1/bash.1.html"
reference: "bash(1)"
related: [{"name": "SSH session scripts", "slug": "linux-ssh-rc-script"}, {"name": "XDG desktop autostart", "slug": "linux-xdg-autostart"}, {"name": "X11 session scripts", "slug": "linux-x11-session-script"}, {"name": "Dynamic login messages", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
execution: "linux-shell-histories"
---

The suffix describes the pattern Faramir recognized on a line. The reader selects indicators and leaves out the rest of the file.

## What to check next

Retrieve the surrounding block, the account’s shell and the session type. Startup files and command histories document different things.
