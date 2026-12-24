---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-lnk"
permalink: "/en/artifacts/caarea/windows-lnk/"
title: "Shell Link · LNK"
description: "Compare the target path with the volume serial number."
system: "Windows"
guide: "windows-jump-lists-lnk"
guide_ref: "windows-jump-lists-lnk"
source_path: "AppData\\Roaming\\Microsoft\\Windows\\Recent\\*.lnk"
artifacts: ["lnk"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/jumplists.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/shell/links"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Compare the target path with the volume serial number. Embedded times may describe the target when the shortcut was created. Keep these separate from timestamps on the LNK itself.
