---
layout: "masstin-source"
lang: "en"
ref: "ma-system"
permalink: "/en/artifacts/masstin/system/"
title: "SYSTEM · Host identity and DHCP lease"
description: "The reader locates the active ControlSet and reads its interfaces. For DHCP it preserves the address and available lease bounds. Static addresses can lack a validity interval."
system: "Windows"
source_path: "Windows\\System32\\config\\SYSTEM · ControlSet00x\\Services\\Tcpip\\Parameters\\Interfaces"
artifacts: ["hosts.own"]
action: "parse-windows"
search_ids: "Select\\Current Hostname EnableDHCP DhcpIPAddress IPAddress LeaseObtainedTime LeaseTerminatesTime"
image: "/assets/images/social/masstin.png"
related: [{"slug": "grouppolicy-5308", "name": "Group Policy 5308 · Controller name and IP"}, {"slug": "security-4776", "name": "4776 · NTLM credential validation"}]
fields: "Select\\Current Hostname EnableDHCP DhcpIPAddress IPAddress LeaseObtainedTime LeaseTerminatesTime"
---

The reader locates the active ControlSet and reads its interfaces. For DHCP it preserves the address and available lease bounds. Static addresses can lack a validity interval.

## What to cross-check

Compare the incident time with each interface interval under `hosts` in the `.masstin` file. Retain both associations on a dual-homed computer. A later lease cannot identify the previous holder of the address.

## Example with fictional data

On April 12, WS01 held the lease for `192.0.2.15` from 08:00 to 16:00 UTC. FS01 recorded connections from that address at 11:00 and 18:30. The lease supports the first attribution. To attribute the second, check for a renewal or reassignment.
