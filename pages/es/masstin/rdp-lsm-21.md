---
layout: "masstin-source"
lang: "es"
ref: "ma-rdp-lsm-21"
permalink: "/es/artifacts/masstin/rdp-lsm-21/"
title: "21 · Inicio de sesión en LocalSessionManager"
description: "FS01 asignó la sesión 4 a LAB\\ana. En esta familia logon_id contiene el número de sesión de Terminal Services. No lo compares numéricamente con el TargetLogonId hexadecimal de Security."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["21"]
action: "parse-windows"
search_ids: "Address User SessionID Param1 Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-22", "name": "22 · Inicio del entorno de la sesión RDP"}, {"slug": "rdp-rcm-1149", "name": "1149 · Autenticación en RemoteConnectionManager"}]
fields: "Address User SessionID Param1"
---

FS01 asignó la sesión 4 a `LAB\ana`. En esta familia `logon_id` contiene el número de sesión de Terminal Services. No lo compares numéricamente con el `TargetLogonId` hexadecimal de Security.

## Qué contrastar

Usa cuenta, dirección y proximidad temporal para buscar el 4624. Para asociar el inicio del escritorio, usa el mismo `SessionID` en el evento 22 del servidor.
