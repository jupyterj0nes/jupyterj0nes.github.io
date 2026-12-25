---
layout: hub
title: "Tools"
description: "Choose a tool to watch its demo and explore the guides and examples."
lang: en
ref: tools
permalink: /en/tools/
tools:
  - name: masstin
    img: masstin.webp
    q: "Who logged in where?"
    text: "Every login of a network in one timeline, with a hunt and a viewer of its own."
  - name: caarea
    img: caarea.webp
    q: "What ran?"
    text: "Execution evidence, timelines and process trees on Windows and Linux."
  - name: faramir
    img: faramir.svg
    q: "What persists?"
    text: "Windows and Linux persistence, including recovered entries."
  - name: allymacb
    img: allymacb.svg
    q: "What did the file system do?"
    text: "The MACB timeline, with forged dates pointed out."
  - name: etcdump
    img: etcdump-card.svg
    q: "How was that Linux configured?"
    text: "Each Linux machine's configuration, as text and as a timeline."
groups:
  - title: "Start here"
    section: family
    anchor: start
    text: "Combine timelines and findings from several tools in one case."
  - title: "The shared pieces"
    section: common
    anchor: common
    text: "The libraries every tool is built on."
    links:
      - title: "evidencefs"
        url: "https://github.com/jupyterj0nes/evidencefs"
        text: "One reader for images, volumes, shadow copies, triage packages and archives."
      - title: "blockcarve"
        url: "https://github.com/jupyterj0nes/blockcarve"
        text: "The block-wise carving they all use, with structural validators."
      - title: "dirtyhive"
        url: "https://github.com/jupyterj0nes/dirtyhive"
        text: "Dirty registry hives: transaction logs applied and deleted keys recovered."
  - title: "In the works"
    anchor: soon
    text: "Tools that are finished or nearly so, not published yet."
    soon:
      - title: "agentc00pr: the case workbench"
      - title: "opentrail: what was opened"
      - title: "leaktrail: what left the machine"
      - title: "webfoot: what happened in the browser"
      - title: "hivedump: the whole registry as a timeline"
      - title: "hostsweep: YARA, IOC and Sigma over the evidence"
      - title: "lunarrust: Unix triage by CVE"
  - title: "Earlier and contributed"
    section: legacy
    anchor: legacy
image: /assets/images/social/tools.png
---
