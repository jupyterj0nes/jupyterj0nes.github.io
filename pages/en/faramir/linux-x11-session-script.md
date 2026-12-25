---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-x11-session-script"
permalink: "/en/artifacts/faramir/linux-x11-session-script/"
title: "X11 session scripts"
description: "A home directory can retain scripts from a desktop the user no longer runs. Identify the session manager active at the relevant time."
system: "Linux"
source_path: "Xsession.d · ~/.xprofile · ~/.xsession · ~/.xinitrc"
technique: "linux:x11:session_script"
action: "get-linux-persistence"
artifacts: ["linux:x11:session_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L180"
external: "https://manpages.debian.org/bookworm/x11-common/Xsession.5.en.html"
reference: "Debian · Xsession.5"
related: [{"name": "Shell startup files", "slug": "linux-shell"}, {"name": "SSH session scripts", "slug": "linux-ssh-rc-script"}, {"name": "XDG desktop autostart", "slug": "linux-xdg-autostart"}, {"name": "Dynamic login messages", "slug": "linux-motd-script"}]
image: "/assets/images/social/faramir.png"
---

A home directory can retain scripts from a desktop the user no longer runs. Identify the session manager active at the relevant time.

## What to check next

Check graphical session logs and determine which startup path the manager actually processed.
