---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-muicache"
permalink: "/en/artifacts/caarea/windows-muicache/"
title: "MuiCache"
description: "A familiar display name can belong to a differently named file."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "UsrClass.dat · Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache"
artifacts: ["registry:muicache"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

A familiar display name can belong to a differently named file. Extract the value path first, then verify the recovered file’s signature and hash. Display text comes from metadata.
