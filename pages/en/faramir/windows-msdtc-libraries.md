---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-msdtc-libraries"
permalink: "/en/artifacts/faramir/windows-msdtc-libraries/"
title: "MSDTC Oracle libraries"
description: "An Oracle client changes the appropriate baseline for this host. Retain the value name and library reference."
system: "Windows"
source_path: "Software\\Microsoft\\MSDTC\\MTxOCI · OracleOciLib / OracleSqlLib / OracleXaLib"
technique: "msdtc_oracle_library"
action: "get-msdtc-libraries"
artifacts: ["windows:persistence:msdtc_oracle_library"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L211"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Service DLL", "slug": "windows-service-dlls"}]
image: "/assets/images/social/faramir.png"
---

An Oracle client changes the appropriate baseline for this host. Retain the value name and library reference.

## What to check next

Compare machines running the same application and client version. Verify which file actually loaded.
