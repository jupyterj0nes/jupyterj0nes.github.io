---
layout: "masstin-source"
lang: "en"
ref: "ma-cortex-network"
permalink: "/en/artifacts/masstin/cortex-network/"
title: "Cortex XDR · Agent network connections"
description: "The reader determines direction from service ports. If the local port is a service port, it places the agent at the destination. For an outbound connection, the destination can be the remote address."
system: "Cortex XDR"
source_path: "xdr_data · NETWORK"
artifacts: ["xdr_network"]
action: "parse-cortex"
search_ids: "agent_hostname action_local_port action_remote_port action_local_ip action_remote_ip actor_primary_username"
image: "/assets/images/social/masstin.png"
related: [{"slug": "sysmon-3", "name": "Sysmon 3 · Process and network connection"}, {"slug": "cortex-eventlog", "name": "Cortex XDR · Windows events from the agent"}]
fields: "agent_hostname action_local_port action_remote_port action_local_ip action_remote_ip actor_primary_username"
---

The reader determines direction from service ports. If the local port is a service port, it places the agent at the destination. For an outbound connection, the destination can be the remote address.

## What to cross-check

Inspect both original ports and agent coverage. The same flow may be observed at both endpoints. Check the server logon before attributing access to the process account.

## Example with fictional data

FS01 records local port `445` and remote port `51842` at `192.0.2.15`. WS01 reports the endpoints in reverse in the same second. Check both IP addresses and the protocol before counting the flow. To identify the share, look for a 5140 on FS01.
