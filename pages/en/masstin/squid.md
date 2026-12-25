---
layout: "masstin-source"
lang: "en"
ref: "ma-squid"
permalink: "/en/artifacts/masstin/squid/"
title: "Squid · Requests and CONNECT tunnels"
description: "Squid can record an HTTP request, a tunnel target or a denial. A CONNECT target typically identifies a host and port. The row alone cannot reveal content protected by the tunnel."
system: "YAML"
source_path: "rules/proxy/squid.yaml"
artifacts: ["SQUID-CONNECT", "SQUID-HTTP", "SQUID-DENIED"]
action: "parse-custom"
search_ids: "access.log TCP_DENIED CONNECT HTTP target URL CONNECT FAILED_LOGON proxy"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cloudflare-access", "name": "Cloudflare Access · Application access decision"}, {"slug": "palo-alto-traffic", "name": "PAN-OS · Traffic attributed to a user"}]
fields: "access.log TCP_DENIED CONNECT HTTP target URL"
---

Squid can record an `HTTP` request, a tunnel `target` or a denial. A `CONNECT` `target` typically identifies a host and port. The row alone cannot reveal content protected by the tunnel.

## What to cross-check

Return to the response code and Squid result. An ACL denial can appear as `FAILED_LOGON` under this rule without a password error.
