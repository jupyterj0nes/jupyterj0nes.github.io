---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-xdg-autostart"
permalink: "/en/artifacts/faramir/linux-xdg-autostart/"
title: "XDG desktop autostart"
description: "A file with the same name can exist in the profile and in the global directory. Retain both versions and identify the desktop in use."
system: "Linux"
source_path: "~/.config/autostart/ · /etc/xdg/autostart/ · *.desktop"
technique: "linux:xdg:autostart"
action: "get-linux-persistence"
artifacts: ["linux:xdg:autostart"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/autostart.rs#L79"
external: "https://specifications.freedesktop.org/autostart-spec/latest/"
reference: "freedesktop.org · XDG"
related: [{"name": "Shell startup files", "slug": "linux-shell"}, {"name": "SSH session scripts", "slug": "linux-ssh-rc-script"}, {"name": "X11 session scripts", "slug": "linux-x11-session-script"}, {"name": "Dynamic login messages", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
---

A file with the same name can exist in the profile and in the global directory. Retain both versions and identify the desktop in use.

## What to check next

Review visibility flags and environment restrictions before looking for a process in the graphical session.
