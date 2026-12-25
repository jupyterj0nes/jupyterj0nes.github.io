---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-motd-script"
permalink: "/en/artifacts/faramir/linux-motd-script/"
title: "Dynamic login messages"
description: "The message presented to a user may have been generated before the connection. The row identifies an available script."
system: "Linux"
source_path: "/etc/update-motd.d/"
technique: "linux:motd:script"
action: "get-linux-persistence"
artifacts: ["linux:motd:script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L177"
external: "https://manpages.debian.org/bookworm/libpam-modules/pam_motd.8.en.html"
reference: "Debian · pam_motd.8"
related: [{"name": "Shell startup files", "slug": "linux-shell"}, {"name": "SSH session scripts", "slug": "linux-ssh-rc-script"}, {"name": "XDG desktop autostart", "slug": "linux-xdg-autostart"}, {"name": "X11 session scripts", "slug": "linux-x11-session-script"}]
image: "/assets/images/social/faramir.png"
---

The message presented to a user may have been generated before the connection. The row identifies an available script.

## What to check next

Check the distribution’s update mechanism and compare the script with the package that installed it.
