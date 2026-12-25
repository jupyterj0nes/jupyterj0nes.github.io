---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-ssh-authorized-keys-command"
permalink: "/es/artifacts/faramir/linux-ssh-authorized-keys-command/"
title: "Consulta externa de claves de SSH"
description: "Un fichero authorized_keys vacío puede coexistir con un proveedor externo de identidades. Identifica el componente al que hace referencia la configuración."
system: "Linux"
source_path: "/etc/ssh/sshd_config · sshd_config.d · AuthorizedKeysCommand"
technique: "linux:ssh:authorized_keys_command"
action: "get-linux-persistence"
artifacts: ["linux:ssh:authorized_keys_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ssh.rs#L140"
external: "https://man.openbsd.org/sshd_config.5"
reference: "OpenSSH · sshd_config"
related: [{"name": "Claves públicas autorizadas de SSH", "slug": "linux-ssh-authorized-key"}, {"name": "Restricciones de sesión de SSH", "slug": "linux-ssh-force-command"}, {"name": "Scripts de sesión de SSH", "slug": "linux-ssh-rc-script"}]
image: "/assets/images/social/faramir.png"
---

Un fichero authorized_keys vacío puede coexistir con un proveedor externo de identidades. Identifica el componente al que hace referencia la configuración.

## Qué contrastar

Comprueba su ámbito efectivo y los registros del proveedor para la cuenta y la hora del acceso.
