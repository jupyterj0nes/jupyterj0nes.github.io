---
layout: post
title: "Winlogbeat: Lateral Movement Forensic Artifacts in JSON Format"
date: 2026-04-07 12:00:00 +0100
category: artifacts
section: lateral-feeds
order: 20
lang: en
ref: artifact-winlogbeat
tags: [winlogbeat, lateral-movement, dfir, masstin, siem, elastic, json]
description: "How to leverage Winlogbeat JSON logs to detect lateral movement, and how masstin parses these artifacts."
comments: true
---

## Logs forwarded to the SIEM instead of native EVTX

In a company, forensic artifacts aren't always in their native format. Windows Event Logs are forwarded to SIEMs by agents like Winlogbeat, which turn them into JSON. For a forensic analyst, knowing how to parse these formats matters as much as knowing the native Event IDs: it is little use knowing that 4624 means a logon if you can't get it out of a Winlogbeat JSON when the original EVTX files are gone.

[Masstin](/en/tools/masstin-lateral-movement-rust/) takes Winlogbeat JSON as an input source, so forwarded logs go into the same lateral movement timeline.

---

## What Winlogbeat is

Winlogbeat is a lightweight Elastic agent that forwards Windows Event Logs to Elasticsearch, Logstash or other destinations. It converts each EVTX event into a structured JSON document. It keeps all the fields of the original event, but reorganizes them into the Elastic Common Schema (ECS) field hierarchy.

---

## Winlogbeat JSON structure

A Security.evtx 4624 event in Winlogbeat format has this structure:

```json
{
  "@timestamp": "2026-04-07T14:23:01.000Z",
  "event": {
    "code": "4624",
    "provider": "Microsoft-Windows-Security-Auditing",
    "action": "logged-in"
  },
  "winlog": {
    "event_id": 4624,
    "channel": "Security",
    "computer_name": "SERVER01.domain.com",
    "event_data": {
      "TargetUserName": "admin",
      "TargetDomainName": "DOMAIN",
      "LogonType": "3",
      "IpAddress": "10.0.1.50",
      "IpPort": "52341",
      "LogonProcessName": "NtLmSsp",
      "AuthenticationPackageName": "NTLM",
      "WorkstationName": "WKS01"
    }
  },
  "host": {
    "name": "SERVER01"
  },
  "source": {
    "ip": "10.0.1.50",
    "port": 52341
  },
  "user": {
    "name": "admin",
    "domain": "DOMAIN"
  }
}
```

---

## Fields that matter for lateral movement

| Winlogbeat field | Original EVTX field | Forensic use |
|-----------------|---------------------|-------------|
| `winlog.event_id` | Event ID | Identify event type |
| `winlog.event_data.TargetUserName` | TargetUserName | Authenticated account |
| `winlog.event_data.LogonType` | LogonType | Type 3 (network), type 10 (RDP) |
| `winlog.event_data.IpAddress` | IpAddress | Source IP |
| `winlog.computer_name` | Computer | Destination machine |
| `winlog.event_data.AuthenticationPackageName` | AuthenticationPackageName | NTLM vs Kerberos |
| `winlog.event_data.WorkstationName` | WorkstationName | Source machine name (NTLM) |
| `@timestamp` | TimeCreated | Event timestamp |

---

## How masstin parses Winlogbeat

Masstin recognizes Winlogbeat JSON files by itself and extracts the fields needed for lateral movement. The JSON can come in two variants:

1. NDJSON (Newline Delimited JSON): one JSON document per line, the usual thing in Elasticsearch exports.
2. JSON array: an array of documents, less common but supported.

```bash
masstin -a parse -d /path/to/winlogbeat/ -o timeline.csv
```

The file names do not matter. Masstin walks the folder, opens the files ending in `.json`, `.ndjson` or `.jsonl` and looks at their content: if they hold Windows events with the Winlogbeat fields (`winlog.event_id`, `winlog.channel`, `winlog.event_data.*`), it reads them.

Masstin maps the ECS/Winlogbeat fields to its internal normalized format, so Winlogbeat events come out in the timeline with the same structure as those parsed directly from EVTX.

> When you don't have access to the original EVTX files (rotated, deleted or inaccessible), the data Winlogbeat forwarded to Elasticsearch may be your only source of events. Masstin works with it directly.

---

## Common Winlogbeat scenarios

| Scenario | What to do |
|----------|-----------|
| Original EVTX available | Parse them directly with masstin, which is more efficient |
| Data only in Elasticsearch | Export as NDJSON and parse with masstin |
| Partially rotated EVTX | Combine the available EVTX with the Winlogbeat export to fill the gaps |
| Retroactive investigation | Winlogbeat data in the SIEM may cover months of retention |

This article does not cover how to get the documents out of Elasticsearch: that is done with Elastic's own export tooling. What masstin needs from the result is a file with one JSON document per line (NDJSON) in which every document keeps its `winlog` block.

---

## Native EVTX compared with Winlogbeat

| Source | Format | What it provides | Limitations |
|--------|--------|-----------------|-------------|
| Native EVTX | Binary (.evtx) | Complete data, all fields | Requires having the `.evtx` files (from the machine, a triage or an image); log rotation deletes old events |
| Winlogbeat | JSON (NDJSON) | Extended retention in SIEM | May lack context if not all fields are forwarded |

In an investigation you rarely have the original EVTX files from every machine, and the logs Winlogbeat forwarded cover part of what would otherwise be blind spots. That is why [masstin](/en/tools/masstin-lateral-movement-rust/) accepts Winlogbeat JSON exports and merges them into the same lateral movement timeline as native EVTX files.
