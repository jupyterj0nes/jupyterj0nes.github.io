---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-ssh-rc-script"
permalink: "/en/artifacts/faramir/linux-ssh-rc-script/"
title: "SSH session scripts"
description: "Keep system and per-user copies separate. Effective settings determine which file is relevant to a particular session."
system: "Linux"
source_path: "/etc/ssh/sshrc · ~/.ssh/rc"
technique: "linux:ssh:rc_script"
action: "get-linux-persistence"
artifacts: ["linux:ssh:rc_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L179"
external: "https://man.openbsd.org/sshd.8"
reference: "OpenSSH · sshd"
related: [{"name": "Shell startup files", "slug": "linux-shell"}, {"name": "XDG desktop autostart", "slug": "linux-xdg-autostart"}, {"name": "X11 session scripts", "slug": "linux-x11-session-script"}, {"name": "Dynamic login messages", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
---

Keep system and per-user copies separate. Effective settings determine which file is relevant to a particular session.

## What to check next

Link the profile to an accepted login and compare its contents with the managed server version.
