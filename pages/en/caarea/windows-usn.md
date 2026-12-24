---
samples: ["ntfs:usn:deleted", "ntfs:usn:deleted:carved", "ntfs:usn:file_create", "ntfs:usn:file_create:carved", "ntfs:usn:file_delete", "ntfs:usn:file_delete:carved", "ntfs:usn:file_modified", "ntfs:usn:file_modified:carved", "ntfs:usn:log_cleared", "ntfs:usn:log_cleared:carved", "ntfs:usn:renamed:carved"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-usn"
permalink: "/en/artifacts/caarea/windows-usn/"
title: "NTFS · $UsnJrnl"
description: "Pair renames by file reference."
system: "Windows"
guide: "windows-mft-usnjrnl-executables"
guide_ref: "windows-mft-usnjrnl-executables"
source_path: "$Extend\\$UsnJrnl:$J"
artifacts: ["ntfs:usn:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/ntfs/usn.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/fileio/change-journals"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Pair renames by file reference. Inspect the reason flags and parent directory sequence. A rewritten PF is a reason to inspect Prefetch itself.
