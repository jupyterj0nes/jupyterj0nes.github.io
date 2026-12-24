---
samples: ["registry:amcache:device_container", "registry:amcache:device_pnp"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-amcache-device"
permalink: "/en/artifacts/caarea/windows-amcache-device/"
title: "Amcache · PnP"
description: "Device entries provide inventory context."
system: "Windows"
guide: "windows-amcache"
guide_ref: "windows-amcache"
source_path: "Amcache.hve · InventoryDevicePnp / InventoryDeviceContainer"
artifacts: ["registry:amcache:device_pnp", "registry:amcache:device_container"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/AmcacheParser"
reference: "AmcacheParser"
image: "/assets/images/social/caarea.png"
---

Device entries provide inventory context. Match the instance and container identifiers against SYSTEM before connecting an external device to execution from a particular volume.
