---
layout: "masstin-source"
lang: "en"
ref: "ma-hostname"
permalink: "/en/artifacts/masstin/hostname/"
title: "Linux hostname in a triage collection"
description: "The reader looks for the host name in the collected configuration. With loose log files the containing directory can end up naming the destination. That is how the samples stored under LN01 get their label."
system: "Linux"
source_path: "/etc/hostname · /etc/sysconfig/network"
artifacts: ["dst_computer"]
action: "parse-linux"
search_ids: "hostname HOSTNAME dst_computer"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Key accepted by sshd"}, {"slug": "timezone", "name": "Host time zone and syslog timestamps"}]
fields: "hostname HOSTNAME dst_computer"
---

The reader looks for the host name in the collected configuration. With loose log files the containing directory can end up naming the destination. That is how the samples stored under LN01 get their label.

## What to cross-check

Compare `dst_computer` with the acquisition inventory. If two `hosts` were combined in a generic folder, separate their sources before interpreting the graph.

## Example with fictional data

The collection has two paths, `LN01/var/log/auth.log` and `LN02/var/log/auth.log`. Both record ana at 08:30 UTC. Check each system’s `/etc/hostname` before deduplicating. Two different destinations warrant investigating two logons.
