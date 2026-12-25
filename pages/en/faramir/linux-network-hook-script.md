---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-network-hook-script"
permalink: "/en/artifacts/faramir/linux-network-hook-script/"
title: "Network event scripts"
description: "A server may retain configuration for more than one network manager. Associate each script with its manager and expected event."
system: "Linux"
source_path: "NetworkManager/dispatcher.d · /etc/network/if-*.d · dhclient-*-hooks.d"
technique: "linux:network:hook_script"
action: "get-linux-persistence"
artifacts: ["linux:network:hook_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L178"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "udev device actions", "slug": "linux-udev-run-action"}]
image: "/assets/images/social/faramir.png"
---

A server may retain configuration for more than one network manager. Associate each script with its manager and expected event.

## What to check next

Review link changes or DHCP leases in the same boot and establish which manager owned that interface.
