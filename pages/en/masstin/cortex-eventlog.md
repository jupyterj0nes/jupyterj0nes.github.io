---
layout: "masstin-source"
lang: "en"
ref: "ma-cortex-eventlog"
permalink: "/en/artifacts/masstin/cortex-eventlog/"
title: "Cortex XDR · Windows events from the agent"
description: "The reader accepts event fields as an object or JSON text. It requires the agent name and event data. It retains the Windows ID and writes cortex_xdr_eventlog to log_filename."
system: "Cortex XDR"
source_path: "xdr_data · EVENT_LOG"
artifacts: ["4624", "4625", "4634", "4647", "4648", "4768", "4769", "4770", "4771", "4776", "4778", "4779", "5140", "5145", "1024"]
action: "parse-cortex"
search_ids: "action_evtlog_event_id action_evtlog_data_fields agent_hostname masstin_ms _time"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5145", "name": "5145 · SMB object access check"}, {"slug": "cortex-forensics", "name": "Cortex Forensics · Collected event logs"}]
fields: "action_evtlog_event_id action_evtlog_data_fields agent_hostname masstin_ms _time"
---

The reader accepts event fields as an object or JSON text. It requires the agent name and event data. It retains the Windows ID and writes `cortex_xdr_eventlog` to `log_filename`.

## What to cross-check

Verify the list of queried IDs. For instance, `5145` is included here and may be absent from a separate forensic collection. Compare records before adding the two sets together.

## Example with fictional data

The FS01 agent reports a type 3 logon in 4624 and a 5145 with the same logon ID. The first places the network logon in time. The second gives you a path to investigate. Establishing that the file was read requires evidence of the operation itself.
