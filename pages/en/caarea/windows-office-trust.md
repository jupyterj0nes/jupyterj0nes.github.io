---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-office-trust"
permalink: "/en/artifacts/caarea/windows-office-trust/"
title: "Office TrustRecords"
description: "Record the Office version, application and document path."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Office\\…\\Security\\Trusted Documents\\TrustRecords"
artifacts: ["registry:msoffice:trustrecords"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Record the Office version, application and document path. Check the original document before interpreting the trust flags, then examine the Office process at that time.
