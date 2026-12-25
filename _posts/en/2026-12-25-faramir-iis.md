---
layout: post
title: "IIS in Faramir. Three timestamps for one removed handler"
short: "IIS in Faramir. Three timestamps for one removed handler"
date: 2026-12-25 01:25:00 +0100
category: tools
section: faramir
order: 25
lang: en
ref: tool-faramir-iis
tags: [faramir, dfir, iis, windows, persistence]
description: "How to date an IIS mapping with four copies of applicationHost.config and one row recovered by Faramir. Includes the CSV and screenshot."
comments: true
image: /assets/images/social/faramir.png
---
[This Faramir CSV](/assets/data/faramir/iis.csv) has a row marked `deleted` at **10:00**. Put 10:00 down as the removal time in your report and you are at least an hour early. The 11:00 copy still contains the handler.

[![Inventory selected in Faramir. The detail pane shows copy 3 and the 12:00 upper bound.](/assets/images/faramir/iis.png)](/assets/images/faramir/iis.png)

## Reconstruct the change

I built a test collection with four historical copies of `applicationHost.config`, the current configuration and a synthetic registry hive. I ran `get-iis-handlers` against the directory with Faramir 1.0.4. All times are UTC on 1 December 2026. Both class names are fictional.

| Copy | Time | Status | Inventory |
|---|---|---|---|
| 1 | 09:00 | Present | Absent |
| 2 | 10:00 | Present | Present |
| 3 | 11:00 | Present | Present |
| 4 | 12:00 | Present | Absent |
| Current | 13:00 | Present | Absent |

`Status` was already there in the oldest copy. That explains its blank timestamp. Select the second row to see how three fields tell the story of `Inventory`.

- **`timestamp`** reads 10:00, the time of the first copy containing the mapping. We can place the addition somewhere between 09:00 and 10:00.
- **`recovered_from`** ends in `CFGHISTORY_0000000003`. This is the last copy containing the handler, at 11:00.
- **`source_file`** includes `removed by 2026-12-01 12:00:00`. By the 12:00 copy the mapping was gone.

The removal window is **after 11:00 and by 12:00**. The `confidence=high` field refers to the recovery of the entry. Rule H1030 marked both handlers as candidates. I would check the site logs for requests to `report` and look for corroborating server telemetry before attributing code execution to the handler.

```bash
faramir --ui --ui-timeline iis.csv --ui-view timeline --ui-select 1
```

I ran the test again with an empty handler list in the current configuration. With the same four historical copies, version 1.0.4 returned zero rows. In that case, **inspect the copies directly**. The [reader in this version](https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2455-L2460) moves on to the next file when the list is empty.

## What to preserve

Collect the configuration under `Windows\System32\inetsrv\config`, [IIS configuration history](https://learn.microsoft.com/en-us/iis/configuration/system.applicationhost/confighistory), the host registry hives and the applications’ `web.config` files. Preserve paths and timestamps. The server history does not track individual `web.config` changes. Every row from a given `web.config` shares that file’s modification time.

The same collection can contain [modules](/en/artifacts/faramir/windows-iis-modules/), [handler mappings](/en/artifacts/faramir/windows-iis-handlers/) and [explicit machineKey settings](/en/artifacts/faramir/windows-iis-machine-key/). Keep the original configuration files private when sharing a case.

[IIS collection guide](https://github.com/jupyterj0nes/faramir/blob/main/docs/iis.md) · [Persistence index](/en/artifacts/#persistence)
