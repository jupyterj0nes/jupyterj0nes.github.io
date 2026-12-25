---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-ssh-force-command"
permalink: "/es/artifacts/faramir/linux-ssh-force-command/"
title: "Restricciones de sesión de SSH"
description: "Una directiva puede pertenecer a un bloque que solo afecta a ciertas cuentas. Conserva las condiciones que rodean la línea."
system: "Linux"
source_path: "sshd_config · Match / ForceCommand"
technique: "linux:ssh:force_command"
action: "get-linux-persistence"
artifacts: ["linux:ssh:force_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ssh.rs#L154"
external: "https://man.openbsd.org/sshd_config.5"
reference: "OpenSSH · sshd_config"
related: [{"name": "Claves públicas autorizadas de SSH", "slug": "linux-ssh-authorized-key"}, {"name": "Consulta externa de claves de SSH", "slug": "linux-ssh-authorized-keys-command"}, {"name": "Scripts de sesión de SSH", "slug": "linux-ssh-rc-script"}]
image: "/assets/images/social/faramir.png"
---

Una directiva puede pertenecer a un bloque que solo afecta a ciertas cuentas. Conserva las condiciones que rodean la línea.

## Qué contrastar

En un servidor de transferencia compara el alcance con las cuentas de SFTP y los registros del subsistema.
