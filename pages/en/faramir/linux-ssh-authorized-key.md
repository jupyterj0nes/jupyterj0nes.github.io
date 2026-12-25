---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-ssh-authorized-key"
permalink: "/en/artifacts/faramir/linux-ssh-authorized-key/"
title: "SSH authorized public keys"
description: "The comment at the end of a key is free text. Use the public key fingerprint and account owner to distinguish entries."
system: "Linux"
source_path: "~/.ssh/authorized_keys · authorized_keys2"
technique: "linux:ssh:authorized_key"
action: "get-linux-persistence"
artifacts: ["linux:ssh:authorized_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ssh.rs#L77"
external: "https://man.openbsd.org/sshd.8"
reference: "OpenSSH · sshd"
related: [{"name": "External SSH key lookup", "slug": "linux-ssh-authorized-keys-command"}, {"name": "SSH session restrictions", "slug": "linux-ssh-force-command"}, {"name": "SSH session scripts", "slug": "linux-ssh-rc-script"}]
image: "/assets/images/social/faramir.png"
---

The comment at the end of a key is free text. Use the public key fingerprint and account owner to distinguish entries.

## What to check next

Look for that fingerprint in successful authentication records where logging permits. Omit key material from the report.
