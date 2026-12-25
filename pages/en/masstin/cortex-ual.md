---
layout: "masstin-source"
lang: "en"
ref: "ma-cortex-ual"
permalink: "/en/artifacts/masstin/cortex-ual/"
title: "Cortex Forensics · Server role accesses"
description: "The aggregate record combines account, role and address. The reader skips entries missing the host or user. Two different timestamps can produce two rows for the same counter."
system: "Cortex XDR"
source_path: "forensics_user_access_logging"
artifacts: ["SMB", "RDP", "HTTP", "LDAP", "DHCP", "DNS", "PRINT", "CERT", "UAL"]
action: "parse-cortex"
search_ids: "forensics_user_access_logging user host_name ip_address role_name role_guid insert_date last_access access_count"
image: "/assets/images/social/masstin.png"
related: [{"slug": "ual", "name": "UAL · First and last access by role"}, {"slug": "cortex-forensics", "name": "Cortex Forensics · Collected event logs"}]
fields: "forensics_user_access_logging user host_name ip_address role_name role_guid insert_date last_access access_count"
---

The aggregate record combines account, role and address. The reader skips entries missing the host or user. Two different timestamps can produce two rows for the same counter.

## What to cross-check

Compare the role and interval bounds to the disk `UAL` database. If they describe the same observation, retain both sources without adding `access_count` again.

## Example with fictional data

The export reports `access_count=6` for ana on FS01. The local database has a record with the same address, role, first access and last access. Link both records and report six accesses as long as both sources describe the same aggregate.
