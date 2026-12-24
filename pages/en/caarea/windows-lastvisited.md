---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-lastvisited"
permalink: "/en/artifacts/caarea/windows-lastvisited/"
title: "LastVisitedPidlMRU"
description: "This application and folder pair can come from a file dialog."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\ComDlg32\\LastVisitedPidlMRU"
artifacts: ["registry:lastvisitedmru"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

This application and folder pair can come from a file dialog. Look for an LNK or Jump List to identify a specific file. The user may have canceled the dialog after browsing.
