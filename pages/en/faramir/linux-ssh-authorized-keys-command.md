---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-ssh-authorized-keys-command"
permalink: "/en/artifacts/faramir/linux-ssh-authorized-keys-command/"
title: "External SSH key lookup"
description: "An empty authorized_keys file can coexist with an external identity provider. Identify the component referenced by the configuration."
system: "Linux"
source_path: "/etc/ssh/sshd_config · sshd_config.d · AuthorizedKeysCommand"
technique: "linux:ssh:authorized_keys_command"
action: "get-linux-persistence"
artifacts: ["linux:ssh:authorized_keys_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ssh.rs#L140"
external: "https://man.openbsd.org/sshd_config.5"
reference: "OpenSSH · sshd_config"
related: [{"name": "SSH authorized public keys", "slug": "linux-ssh-authorized-key"}, {"name": "SSH session restrictions", "slug": "linux-ssh-force-command"}, {"name": "SSH session scripts", "slug": "linux-ssh-rc-script"}]
image: "/assets/images/social/faramir.png"
---

An empty authorized_keys file can coexist with an external identity provider. Identify the component referenced by the configuration.

## What to check next

Check its effective scope and the provider’s records for the account and access time.
