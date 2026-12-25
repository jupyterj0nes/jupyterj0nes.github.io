---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-ssh-authorized-key"
permalink: "/es/artifacts/faramir/linux-ssh-authorized-key/"
title: "Claves públicas autorizadas de SSH"
description: "El comentario al final de una clave es texto libre. Usa la huella de la clave pública y el propietario de la cuenta para distinguir entradas."
system: "Linux"
source_path: "~/.ssh/authorized_keys · authorized_keys2"
technique: "linux:ssh:authorized_key"
action: "get-linux-persistence"
artifacts: ["linux:ssh:authorized_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ssh.rs#L77"
external: "https://man.openbsd.org/sshd.8"
reference: "OpenSSH · sshd"
related: [{"name": "Consulta externa de claves de SSH", "slug": "linux-ssh-authorized-keys-command"}, {"name": "Restricciones de sesión de SSH", "slug": "linux-ssh-force-command"}, {"name": "Scripts de sesión de SSH", "slug": "linux-ssh-rc-script"}]
image: "/assets/images/social/faramir.png"
---

El comentario al final de una clave es texto libre. Usa la huella de la clave pública y el propietario de la cuenta para distinguir entradas.

## Qué contrastar

Busca esa huella en registros de autenticación aceptada cuando el nivel de detalle lo permita. Omite el material de clave del informe.
