---
layout: "masstin-source"
lang: "en"
ref: "ma-lanl-auth"
permalink: "/en/artifacts/masstin/lanl-auth/"
title: "LANL · Research authentication data"
description: "The Los Alamos dataset uses anonymised identifiers and relative times. The rule distinguishes outcomes for the LogOn operation. The repository sample exercises the format."
system: "YAML"
source_path: "rules/datasets/lanl-auth.yaml"
artifacts: ["LogOn", "LogOn"]
action: "parse-custom"
search_ids: "auth.txt time src dst auth LogOn Success Fail FAILED_LOGON SUCCESSFUL_LOGON datasets"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mordor", "name": "OTRF Security Datasets · Mordor JSON"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "auth.txt time src dst auth LogOn Success Fail"
---

The Los Alamos dataset uses anonymised identifiers and relative times. The rule distinguishes outcomes for the `LogOn` operation. The repository sample exercises the format.

## What to cross-check

Keep the dataset’s time origin separate from any incident timeline. Before interpreting a gap, check whether those lines carried an operation recognised by the rule.
