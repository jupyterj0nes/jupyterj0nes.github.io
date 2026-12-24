---
layout: post
title: "When did the scheduled task run?"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 150
lang: en
ref: windows-scheduled-tasks-execution
tags: [windows, scheduled-tasks, execution, artifacts]
description: "Follow Security 4698 through TaskScheduler events and the last start retained in TaskCache."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

A 4698 at 08:32 can describe a task due at 03:00 the following day. I keep registration, trigger and individual action times separate.

## Two channels for one task

I first look for the full task name in `Security.evtx`. XML embedded in the event can help compare earlier versions of the action.

| Event | Meaning | Fields that matter |
|-------|---------|--------------------|
| 4698 | Task created | `TaskName`, `TaskContent` (the full XML of the task) |
| 4699 | Task deleted | `TaskName` |
| 4700 / 4701 | Task enabled / disabled | `TaskName` |
| 4702 | Task updated | `TaskName`, `TaskContentNew` |

Then I open `Microsoft-Windows-TaskScheduler/Operational`. A task can stay registered for months and run several actions per instance.

| Event | Meaning |
|-------|---------|
| 106 | Task registered (with the user) |
| 140 / 141 / 142 | Task updated / deleted / disabled |
| 107 / 108 | Triggered by the schedule / by an event |
| 118 / 119 | Triggered at system start / at logon |
| 110 | Run by a user on demand |
| 100 / 102 | Task started / task completed |
| 129 | Process created for the task: path of the program and its PID |
| 200 / 201 | Action started / action completed, with the result code |

## The latest start and earlier runs

The recording contains **34 `registry:tasks:last_start` rows**. Each records the latest available start in TaskCache for the copy being examined. I would never use that count to estimate how many times a task ran.

If the registry still has a time after the channel rolled over, I look for the process in [Security 4688](/en/artifacts/windows-4688-process-creation/) or [Sysmon](/en/artifacts/windows-sysmon-execution/). For tasks with several actions, compare instance identifiers and individual return codes. Event 102 only says the task finished.

## Two ways to find XML

CAAREA reads the XML inside a registration event. I use [Faramir](/en/tools/faramir-persistence/) for task files under `System32\Tasks` and registered definitions in TaskCache. A task can exist without a recorded last start.

**References** · [4698](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4698) · [Task Scheduler](https://learn.microsoft.com/en-us/windows/win32/taskschd/registeredtask-lastruntime)
