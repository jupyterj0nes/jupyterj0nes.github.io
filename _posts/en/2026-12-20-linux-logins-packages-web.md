---
layout: post
title: "Who was logged in and what changed on the Linux host?"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 350
lang: en
ref: linux-logins-packages-web
tags: [linux, wtmp, packages, weblogs, execution, artifacts]
description: "Sessions, package transactions, containers and cloud-init around a process start."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

The first APT block and the first dpkg entry in the recording have the same timestamp. By the end I have **10 APT blocks and 87 dpkg rows**. Adding the two as operator actions would count each dependency separately from the command that installed it.

## Narrow down the session

`wtmp` preserves logins and logouts by terminal. `utmp` reflects current sessions and `btmp` records failed attempts. Split the timeline at reboots and include rotated files before pairing users with terminals. To attribute a command, look up the session identifier in [auditd](/en/artifacts/linux-auditd-execve/).

## Identify the package

On Debian I read `Commandline` and `Requested-By` in `apt/history.log` and check the installed state in `dpkg.log`. The DNF, Yum, pacman and Zypper logs have separate entries below. Establishing first execution takes another source.

## Three different clocks in container metadata

| Source | Time recorded |
|---|---|
| Docker · `config.v2.json` | Creation, start or finish depending on the field |
| containerd · `config.json` | OCI config modification time used as an approximation |
| Podman · `containers.json` | Container creation |

A PID inside the container and the same PID on the host may identify different processes. Check the container ID and PID namespace before joining logs.

## First boot and web requests

The sample contains two `linux:cloud_init:command` rows. I check the module phase and result in `cloud-init.log`. For a machine built from a template, verify its instance ID and boot.

I examine Apache or nginx access logs separately. **CAAREA does not ingest web access logs.** HTTP 200 establishes that the server returned a response. Check host activity against process starts and ancestry, accounting for clock skew between systems.

**References** · [utmp(5)](https://man7.org/linux/man-pages/man5/utmp.5.html) · [dpkg(1)](https://manpages.debian.org/bookworm/dpkg/dpkg.1.en.html) · [Docker](https://docs.docker.com/reference/cli/docker/inspect/) · [cloud-init](https://cloudinit.readthedocs.io/en/latest/reference/modules.html)
