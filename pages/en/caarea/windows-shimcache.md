---
samples: ["registry:shimcache"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-shimcache"
permalink: "/en/artifacts/caarea/windows-shimcache/"
title: "AppCompatCache"
description: "A file timestamp can predate the OS installation."
system: "Windows"
guide: "windows-shimcache-appcompatcache"
guide_ref: "windows-shimcache-appcompatcache"
source_path: "SYSTEM · ControlSet…\\Control\\Session Manager\\AppCompatCache"
artifacts: ["registry:shimcache"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/AppCompatCacheParser"
reference: "AppCompatCacheParser"
image: "/assets/images/social/caarea.png"
---

A file timestamp can predate the OS installation. Check the underlying field and look up the path in the USN journal. A launch time needs independent evidence, particularly on modern Windows.
