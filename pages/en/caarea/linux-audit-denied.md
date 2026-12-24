---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-audit-denied"
permalink: "/en/artifacts/caarea/linux-audit-denied/"
title: "auditd · AVC"
description: "Read source and target contexts and the requested permission."
system: "Linux"
guide: "linux-auditd-execve"
guide_ref: "linux-auditd-execve"
source_path: "audit.log · AVC"
artifacts: ["linux:audit:avc_denied"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/audit.rs"
external: "https://man7.org/linux/man-pages/man8/ausearch.8.html"
reference: "ausearch.8"
image: "/assets/images/social/caarea.png"
---

Read source and target contexts and the requested permission. Check whether the policy was permissive before concluding the operation was blocked.
