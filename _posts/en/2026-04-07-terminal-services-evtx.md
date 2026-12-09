---
layout: post
title: "Terminal Services EVTX: Forensic Tracking of RDP Sessions"
date: 2026-04-07 09:00:00 +0100
category: artifacts
section: lateral-windows
order: 20
lang: en
ref: artifact-terminal-services
tags: [evtx, rdp, terminal-services, lateral-movement, dfir, masstin, remote-desktop]
description: "Forensic analysis of Windows Terminal Services logs: LocalSessionManager, RDPClient, RemoteConnectionManager, and RdpCoreTS for reconstructing lateral movement RDP sessions."
comments: true
---

## RDP as a lateral movement vector

Remote Desktop Protocol (RDP) is one of the legitimate tools attackers abuse most to move laterally within a compromised network. Unlike techniques such as PsExec or WMI, RDP gives the attacker a full desktop: they can work comfortably, run GUI tools, and go less noticed because they blend in with normal administrative activity.

Windows logs RDP activity in several specialized event logs, the Terminal Services ones. Security.evtx captures the type 10 logons; the Terminal Services logs add detail about the whole session lifecycle: connection, authentication, shell start, disconnection and closure.

[Masstin](/en/tools/masstin-lateral-movement-rust/) parses these logs and reconstructs the RDP sessions inside the lateral movement timeline.

---

## LocalSessionManager (Operational)

Log: `Microsoft-Windows-TerminalServices-LocalSessionManager/Operational`

File: `Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx`, in `C:\Windows\System32\winevt\Logs\`. The other logs in this article are in the same folder, named after the channel with `%4` in place of the slash.

This is the most valuable log for tracking RDP sessions on the destination machine. It records every phase of the session lifecycle.

### Event ID 21: successful session logon

Written when a session is opened and created successfully. Careful: a session opened at the machine's physical console writes it too. They are told apart by the source field, which then says `LOCAL` instead of an address.

| Field | Description |
|-------|-------------|
| User | Account that logged on (DOMAIN\user) |
| SessionID | Numeric session identifier |
| Source Network Address | Source machine IP, the piece of data that matters for lateral movement |

> This event confirms the RDP session was fully established, and not only that a connection attempt was made.

### Event ID 22: shell start

Generated when the graphical shell (explorer.exe) starts within the RDP session. It confirms the user has an active desktop.

| Field | Description |
|-------|-------------|
| User | Session account |
| SessionID | Session ID |
| Source Network Address | Source IP |

> If you see a 21 without a subsequent 22, the session was created but the shell never started. This may indicate an automated session or a connection failure.

### Event ID 24: session disconnected

Generated when an RDP session is disconnected without logging off. The session stays active on the server, uses resources and may still be running attacker processes.

| Field | Description |
|-------|-------------|
| User | Session account |
| SessionID | Session ID |

> Attackers frequently disconnect RDP sessions instead of closing them, so they can reconnect later without re-authenticating.

### Event ID 25: session reconnected

Generated when a user reconnects to a previously disconnected session.

| Field | Description |
|-------|-------------|
| User | Reconnected account |
| SessionID | Session ID |
| Source Network Address | IP from which the reconnection occurred (may differ from the original) |

> Compare the IP from the original event 21 with the IP in event 25. If they differ, someone reconnected to the session from a different machine, which may indicate that the credentials were compromised.

---

## TerminalServices-RDPClient (Operational)

Log: `Microsoft-Windows-TerminalServices-RDPClient/Operational`

This log is generated on the source machine (the RDP client), not the destination. It tells you which machine the attacker started the RDP connection from.

### Event ID 1024: outbound RDP connection start

Generated when the RDP client (mstsc.exe or equivalent) initiates a connection to a remote server.

| Field | Description |
|-------|-------------|
| Value | Hostname or IP of the destination server |

> On a compromised workstation, this event tells you what other machines the attacker connected to via RDP. It is the same connection seen from the source, and it complements Event ID 21 on the destination.

### Event ID 1102: outbound RDP connection, with the address

The client writes: *The client has initiated a multi-transport connection to the server*, followed by the server's address. It goes with 1024 in an outbound connection, and between the two they give the destination's name and address.

**Do not confuse it with 1102 in Security.evtx.** There the same number means "the audit log was cleared". They are two different events that share a number because they live in different logs. Before interpreting an Event ID, always check which log it comes from.

---

## RemoteConnectionManager (Operational)

Log: `Microsoft-Windows-TerminalServices-RemoteConnectionManager/Operational`

### Event ID 1149: user authentication accepted

The event text is *Remote Desktop Services: User authentication succeeded*. It is written on the destination machine when the remote desktop service accepts a connection with a user name.

| Field | Description |
|-------|------------|
| User | Account it connected with |
| Domain | Domain provided |
| Source Network Address | Source IP |

Masstin writes it as `SUCCESSFUL_LOGON`.

> Read it with care: despite its name, a 1149 does not prove on its own that a desktop was opened. It says the connection arrived and network authentication was accepted. To state that there was a session, look next for 21 in LocalSessionManager and 4624 type 10 in Security.evtx. A 1149 with neither is a connection that never became a session.
>
> What makes it valuable is that this log rotates far less than Security.evtx: it often keeps the source address of connections from months ago.

---

## RdpCoreTS (Operational)

Log: `Microsoft-Windows-RemoteDesktopServices-RdpCoreTS/Operational`

### Event ID 131: connection accepted

The text is *The server accepted a new TCP connection from client*, with the client's address and port. It is written on the destination as soon as the connection arrives, before any authentication.

| Field | Description |
|-------|------------|
| ConnType | TCP or UDP |
| ClientIP | Address and port of the connecting client |

> It is the only one of these events left behind even when nobody gets as far as typing a user. A scan or a brute force against RDP leaves the source address here, with no account. Masstin writes it as `CONNECT`.

### Event ID 140: wrong user name or password

The text is *A connection from the client computer with an IP address of … failed because the user name or password is not correct*. It is the network authentication failure seen from the destination, with the client's address. Masstin writes it as `FAILED_LOGON`.

---

## Terminal Services event summary

| Log | Event ID | Machine | Description | Relevance |
|-----|:--------:|:-------:|-------------|-----------|
| LocalSessionManager | 21 | Destination | Session logon | High: confirms established RDP session |
| LocalSessionManager | 22 | Destination | Shell start | Medium: confirms active desktop |
| LocalSessionManager | 24 | Destination | Disconnect | Medium: session still active |
| LocalSessionManager | 25 | Destination | Reconnect | High: possible origin change |
| RDPClient | 1024 | Source | Outbound connection (destination name) | High: says where this machine connected to |
| RDPClient | 1102 | Source | Outbound connection (destination address) | High: completes 1024 |
| RemoteConnectionManager | 1149 | Destination | Authentication accepted | High: keeps the source for months |
| RdpCoreTS | 131 | Destination | Connection accepted, unauthenticated | Medium: source address of scans |
| RdpCoreTS | 140 | Destination | Wrong user name or password | High: RDP brute force |

---

## Reconstructing a complete RDP session

[![A real RDP session from the lab in masstin's timeline, filtered on logon_type 10. From top to bottom: the connection arrives (131), the client starts it (1024, 1102), authentication is accepted (1149), the logon happens (4624), the session is created (21), the desktop starts (22) and, later, it is closed (4647, 24).](/assets/images/artifacts/tl-rdp.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-rdp.webp)

<p class="video-cap">A real RDP session from the lab in masstin's timeline, filtered on logon_type 10. From top to bottom: the connection arrives (131), the client starts it (1024, 1102), authentication is accepted (1149), the logon happens (4624), the session is created (21), the desktop starts (22) and, later, it is closed (4647, 24).</p>

To reconstruct an RDP session from start to finish, correlate the events in this order. Those marked Security.evtx are in another file, `Security.evtx`, on the same destination machine:

1. 131 (RdpCoreTS): the connection arrives, with the source address
2. 1149 (RemoteConnectionManager): authentication accepted, with the account and the address
3. 4624 type 10 (Security.evtx): logon
4. 21 (LocalSessionManager): session created
5. 22 (LocalSessionManager): desktop started
6. *...attacker activity...*
7. 24 (LocalSessionManager): disconnection
8. 25 (LocalSessionManager): possible reconnection
9. 4779 (Security.evtx): RDP disconnection recorded
10. 4647/4634 (Security.evtx): logoff

On the source machine, look for 1024 and 1102 (RDPClient) to confirm where the connection was started from.

---

## How masstin processes Terminal Services

[Masstin](/en/tools/masstin-lateral-movement-rust/) reads these four logs: Event IDs 21, 22, 24 and 25 from LocalSessionManager, 1149 from RemoteConnectionManager, 1024 and 1102 from RDPClient and 131 and 140 from RdpCoreTS. It puts them in the CSV timeline together with the Security.evtx events and other artifacts.

```bash
masstin -a parse -d /evidence/logs/ -o timeline.csv
```

You get a single chronological view of how the attacker moved over RDP from one machine to another, with sources and destinations already matched and without opening each EVTX on its own.

Security.evtx gives you the logons. What these logs add is who tried to connect (even when they failed), when the shell started, when the session was disconnected and where it was reconnected from. With many machines, [masstin](/en/tools/masstin-lateral-movement-rust/) processes them in bulk and correlates them with the rest of your lateral movement evidence.
