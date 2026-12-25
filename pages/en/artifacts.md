---
layout: hub
title: "Artifacts"
description: "Forensic artifacts, ordered by the question they answer."
lang: en
ref: artifacts
permalink: /en/artifacts/
groups:
  - title: "Logons and lateral movement"
    anchor: lateral
    text: "Look up a connection by channel and event ID, path or CSV label. The field notes include lab samples. [Watch the masstin demo](/en/tools/masstin/)."
  - title: "Windows"
    section: lateral-windows
    sub: true
  - title: "Linux"
    section: lateral-linux
    sub: true
  - title: "macOS"
    section: lateral-macos
    sub: true
  - title: "EDR, SIEM and network"
    section: lateral-feeds
    sub: true
  - title: "Execution"
    section: execution
    anchor: execution
    text: "Find a source by name, path or event ID. [Watch the CAAREA demo](/en/tools/caarea-execution/)."
  - title: "Persistence"
    anchor: persistence
    text: "Search by CSV label, path, action or event ID. [Explore the Faramir atlas](/en/tools/faramir-techniques/#atlas) or [watch the case walkthrough](/en/tools/faramir-window/)."
  - title: "Recovering what was deleted (carving)"
    section: recovery
    anchor: recovery
    text: "What is left when someone cleared the logs."
    links:
      - title: "Deleted EVTX: carving unallocated space"
        url: "/tools/evtx-carving-unallocated/"
      - title: "Volume Shadow Copies: the logs from before the wipe"
        url: "/tools/masstin-vss-recovery/"
      - title: "UAL: three years of access records that survive log clearing"
        url: "/tools/masstin-ual/"
---

What each system writes down, where, and what you can state from it. They are ordered by the question they answer, which is how you look for them in the middle of a case.
