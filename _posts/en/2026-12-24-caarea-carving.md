---
layout: "post"
title: "What carving recovered from two disk images"
short: "Carving and provenance"
date: 2026-12-24 10:03:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 30
lang: "en"
ref: "caarea-carving"
tags: ["caarea", "dfir", "windows", "linux"]
description: "How to verify a recovered offset and account for 6,688 carved rows without counting them all as deleted executions."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "carving"
---
I checked `state` before looking at any process names. Treating every carved record as a deleted execution would have inflated the case count considerably.

{% include caarea-motion.html clip="carving" caption="The development build during the second pass. Gold marks orphan EVTX records and pink marks freed MFT entries." %}

## Repeat the scan

~~~bash
caarea -f disk.E01 -o disk.csv --carve --process-tree
~~~

The normal readers already examine freed registry cells and unused MFT records. The `--carve` pass searches the underlying image bytes for recognizable structures. A triage package only contains the bytes collected from the host.

## Accounting for the rows in the film

{% include caarea-counts.html %}

Take a `ntfs:usn:file_create:carved` row. Record the offset next to the artifact and identify its volume. Compare the file reference against the MFT from that volume. A different sequence number can mean the slot has been reused.

An orphan EVTX record may retain a timestamp while losing its channel context. Before counting a second execution, check whether a live log or a shadow copy contains the same event. Keep both observations and their provenance.

[Carving reference](https://github.com/jupyterj0nes/caarea/blob/main/docs/carving.md) · [MFT and USN journal](/en/artifacts/windows-mft-usnjrnl-executables/)

{% include caarea-route.html %}
