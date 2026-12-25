---
layout: "masstin-source"
lang: "en"
ref: "ma-timezone"
permalink: "/en/artifacts/masstin/timezone/"
title: "Host time zone and syslog timestamps"
description: "A traditional syslog line may lack both year and UTC offset. Rotations help with the year. The time zone reader looks for the settings collected with the host."
system: "Linux"
source_path: "/etc/localtime · /etc/timezone · /etc/sysconfig/clock · timedatectl"
artifacts: ["UTC"]
action: "parse-linux"
search_ids: "TZif localtime timezone timedatectl RFC3164"
image: "/assets/images/social/masstin.png"
related: [{"slug": "dpkg", "name": "dpkg.log · Dating auth.log across New Year"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}]
fields: "TZif localtime timezone timedatectl RFC3164"
---

A traditional syslog line may lack both year and UTC offset. Rotations help with the year. The time zone reader looks for the settings collected with the host.

## What to cross-check

Check the converted time against an audit record using Unix time. If zone data is missing, record the uncertainty before interpreting a one-hour offset as a second login.

## Example with fictional data

With a confirmed UTC+02:00 offset, `Apr 15 10:30:00` corresponds to 08:30 UTC on the same day. If audit already shows 08:30 UTC, the times agree. Applying the offset again to audit would create an artificial gap.
