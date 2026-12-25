---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-shell"
permalink: "/es/artifacts/faramir/linux-shell/"
title: "Perfiles de shell"
description: "El sufijo describe el patrón que reconoció Faramir en una línea. El lector selecciona indicios y deja fuera el resto del fichero."
system: "Linux"
source_path: "/etc/profile · /etc/profile.d · ~/.profile · ~/.bashrc · ~/.zshrc"
technique: "linux:shell"
action: "get-linux-persistence"
artifacts: ["linux:shell:background_execution", "linux:shell:base64_encoded_payload", "linux:shell:bash_socket_reverse_shell", "linux:shell:credential_harvesting_alias", "linux:shell:credential_harvesting_function", "linux:shell:curl_piped_or_download_exec", "linux:shell:history_tampering", "linux:shell:interactive_shell_spawn", "linux:shell:library_preload_hook", "linux:shell:netcat_network_execution", "linux:shell:one_liner_interpreter_payload", "linux:shell:path_environment_hijack", "linux:shell:temp_directory_script_execution", "linux:shell:tool_shadowing_alias", "linux:shell:unusual_location_execution", "linux:shell:wget_piped_or_download_exec"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/profiles.rs#L9"
external: "https://man7.org/linux/man-pages/man1/bash.1.html"
reference: "bash(1)"
related: [{"name": "Scripts de sesión de SSH", "slug": "linux-ssh-rc-script"}, {"name": "Inicio automático del escritorio XDG", "slug": "linux-xdg-autostart"}, {"name": "Scripts de sesión X11", "slug": "linux-x11-session-script"}, {"name": "Generación del mensaje de bienvenida", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
execution: "linux-shell-histories"
---

El sufijo describe el patrón que reconoció Faramir en una línea. El lector selecciona indicios y deja fuera el resto del fichero.

## Qué contrastar

Recupera el bloque completo, el shell de la cuenta y el tipo de sesión. Un perfil de inicio no equivale al historial de órdenes.
