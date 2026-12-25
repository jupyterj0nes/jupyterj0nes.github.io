---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-file"
permalink: "/en/artifacts/faramir/linux-file/"
title: "File traces in the ext4 journal"
description: "A recovered filename may be all that remains. Where readable content survives, a more specific technique label may appear."
system: "Linux"
source_path: "ext4 · jbd2 · linux:deleted:file / linux:previous_version:file"
technique: "linux:file"
action: "get-linux-persistence"
artifacts: ["linux:deleted:file", "linux:previous_version:file"]
search_ids: "deleted previous_version ext4 jbd2"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/mod.rs#L151"
external: "https://docs.kernel.org/filesystems/ext4/journal.html"
reference: "Linux · JBD2"
related: [{"name": "Recovered registry persistence", "slug": "windows-deleted-persistence"}, {"name": "Processes seen at collection", "slug": "linux-process"}]
image: "/assets/images/social/faramir.png"
---

A recovered filename may be all that remains. Where readable content survives, a more specific technique label may appear.

## What to check next

Keep the transaction and recovery type. Separate the earlier version’s write time from deletion time and from any execution.
