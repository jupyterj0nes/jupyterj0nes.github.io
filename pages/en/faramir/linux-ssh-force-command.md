---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-ssh-force-command"
permalink: "/en/artifacts/faramir/linux-ssh-force-command/"
title: "SSH session restrictions"
description: "A directive may belong to a block affecting only selected accounts. Retain the conditions surrounding the line."
system: "Linux"
source_path: "sshd_config · Match / ForceCommand"
technique: "linux:ssh:force_command"
action: "get-linux-persistence"
artifacts: ["linux:ssh:force_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ssh.rs#L154"
external: "https://man.openbsd.org/sshd_config.5"
reference: "OpenSSH · sshd_config"
related: [{"name": "SSH authorized public keys", "slug": "linux-ssh-authorized-key"}, {"name": "External SSH key lookup", "slug": "linux-ssh-authorized-keys-command"}, {"name": "SSH session scripts", "slug": "linux-ssh-rc-script"}]
image: "/assets/images/social/faramir.png"
---

A directive may belong to a block affecting only selected accounts. Retain the conditions surrounding the line.

## What to check next

On a transfer server, compare its scope with the SFTP account roster and subsystem logs.
