---
layout: "masstin-source"
lang: "en"
ref: "ma-cortex-forensics"
permalink: "/en/artifacts/masstin/cortex-forensics/"
title: "Cortex Forensics · Collected event logs"
description: "These events depend on the forensic collection available. The source field distinguishes Security, RDP, SMB and remote management channels. The output records cortex_evtx_forensics as provenance."
system: "Cortex XDR"
source_path: "forensics_event_log"
artifacts: ["4624", "4625", "4634", "4647", "4648", "4768", "4769", "4770", "4771", "4776", "4778", "4779", "5140", "31001", "30803", "30804", "30805", "30806", "30807", "30808", "1009", "551", "1024", "1102", "1149", "21", "22", "24", "25", "131", "140", "6", "5858"]
action: "parse-cortex"
search_ids: "forensics_event_log event_id source host_name"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cortex-eventlog", "name": "Cortex XDR · Windows events from the agent"}, {"slug": "rdpclient-1024", "name": "1024 · Requested RDP target"}]
fields: "forensics_event_log event_id source host_name"
---

These events depend on the forensic collection available. The source field distinguishes Security, RDP, SMB and remote management channels. The output records `cortex_evtx_forensics` as provenance.

## What to cross-check

Compare time coverage and channels with the agent stream. When a start is missing, check collection bounds before treating an unmatched end as a separate session.

## Example with fictional data

The FS01 collection starts at 09:00 UTC and contains a 4634 at 09:12. Agent data includes a 4624 at 08:40. Check the host, boot, account and logon ID before pairing the events. The start would fall outside the collection window.
