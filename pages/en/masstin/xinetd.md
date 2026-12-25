---
layout: "masstin-source"
lang: "en"
ref: "ma-xinetd"
permalink: "/en/artifacts/masstin/xinetd/"
title: "xinetd · SSH service startup"
description: "This line records xinetd handing the connection to the SSH service. The pattern that the reader accepts includes an address prefixed by ::ffff:. There is no authenticated user in this row."
system: "Linux"
source_path: "/var/log/secure · /var/log/messages"
artifacts: ["SSH_CONNECT"]
action: "parse-linux"
search_ids: "START ssh pid from ::ffff: CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "messages", "name": "messages · Unknown SSH user"}, {"slug": "auth", "name": "auth.log · Key accepted by sshd"}]
fields: "START ssh pid from ::ffff:"
---

This line records `xinetd` handing the connection to the SSH service. The pattern that the reader accepts includes an address prefixed by `::ffff:`. There is no authenticated user in this row.

## What to cross-check

Read the spawned process ID `from` the source line. Then look for the `sshd` outcome for that address. If only startup is present, leave the outcome open.
