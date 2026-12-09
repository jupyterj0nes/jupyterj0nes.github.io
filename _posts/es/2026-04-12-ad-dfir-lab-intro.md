---
layout: post
title: "The Iron Throne of DFIR: Construyendo un laboratorio de Active Directory para entrenamiento forense"
date: 2026-04-12 10:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-intro/
lang: es
ref: case-ad-dfir-lab-intro
tags: [dfir, active-directory, lab, proxmox, goad, hetzner, forense]
description: "Serie completa sobre cómo montar un laboratorio de Active Directory con dos forests, nueve máquinas virtuales, vulnerabilidades preconfiguradas y auditoría avanzada, automatizado sobre un servidor dedicado de Hetzner por 38 EUR al mes."
comments: true
---

## Por qué montarse un Active Directory propio

La mayoría de los incidentes que se investigan en una empresa pasan en un Active Directory. Kerberoasting, movimiento lateral con PsExec, DCSync, abuso de ADCS: salen en un caso detrás de otro. El problema es que no hay muchos sitios donde practicar el lado forense de todo eso.

Por si alguno de esos nombres te suena a chino, en corto. Kerberoasting es pedir tickets de servicio de Kerberos para sacar en casa, sin tocar la red, la contraseña de la cuenta de servicio. PsExec ejecuta comandos en otro Windows por la red. DCSync es hacerse pasar por un controlador de dominio para que otro te entregue los hashes de las contraseñas. Y ADCS es el servicio de certificados de Active Directory, que mal configurado deja pedir certificados a nombre de otro usuario. Todos vuelven a salir, con más calma, a lo largo de la serie.

Los laboratorios de las certificaciones se quedan cortos, y en las plataformas online compartes el entorno con más gente y con sus restricciones. Yo quería un laboratorio mío: con su dominio, sus usuarios y su ruido de red, que pudiera atacar y del que luego pudiera sacar las imágenes forenses para analizarlas igual que en un caso.

## Qué vamos a construir

Un Active Directory entero, montado sobre [GOAD (Game of Active Directory)](https://github.com/Orange-Cyberdefense/GOAD) de Orange Cyberdefense. De ahí viene Juego de Tronos en los nombres:

```
Hetzner AX41-NVMe (Ryzen 5 3600, 64 GB RAM, 2x512 GB NVMe) — 38 EUR/mes

VLAN 10 — Red corporativa (192.168.10.0/24)
  DC01  kingslanding   Win Server 2019   Root DC, ADCS, DNS, DHCP
  DC02  winterfell     Win Server 2019   Child domain: north.sevenkingdoms.local
  SRV02 castelblack    Win Server 2019   IIS, MSSQL, file shares, WinRM
  DC03  meereen        Win Server 2016   Segundo forest: essos.local
  SRV03 braavos        Win Server 2016   Cross-forest trust
  WS01  highgarden     Windows 10        Workstation del dominio
  LNX01 oldtown        Ubuntu 22.04      SSSD + autenticación contra AD

VLAN 20 — Red de ataque (192.168.20.0/24)
  KALI  nightking      Kali Linux        Impacket, BloodHound, Certipy, Rubeus...

pfSense como firewall entre VLANs — Kali tiene que pivotar, como en un pentest real.
```

Son dos forests con una relación de confianza en los dos sentidos, tres dominios y nueve máquinas virtuales (las ocho de la lista y pfSense). Usuarios hay unos 46, los que crea GOAD; no pasé BadBlood para generar miles. Las vulnerabilidades vienen puestas: AS-REP Roasting, Kerberoasting, delegación, ADCS de ESC1 a ESC13 en essos.local y abuso de ACL, entre otras.

## Para qué sirve luego

Un entorno vulnerable ya lo da GOAD. Lo que añade este laboratorio es poder hacer la investigación de principio a fin, una y otra vez:

1. Generar el ruido de fondo: dos años de actividad de oficina simulada antes de cualquier ataque (Part 8).
2. Hacer un snapshot del estado limpio.
3. Lanzar un ataque desde Kali, a mano o con un script.
4. Sacar las imágenes forenses de las máquinas comprometidas, en raw comprimido con zstd (Part 9).
5. Analizarlas con lo que uses: masstin, Volatility, plaso.
6. Volver al snapshot y repetir con otro ataque.

Cada ataque deja sus rastros, y parte del ejercicio es encontrarlos. Estos son los eventos que más vas a mirar:

| Evento | Registro | Qué dice |
|---|---|---|
| 4624 | Security | Un inicio de sesión correcto |
| 4769 | Security | Se pidió un ticket de servicio de Kerberos |
| 4662 | Security | Una operación sobre un objeto de Active Directory |
| 1 | Sysmon | Se creó un proceso, con su línea de comandos |
| 4104 | PowerShell | El texto del script que se ejecutó |

## La serie

Cada parte tiene sus scripts en el repositorio y cuenta también lo que salió mal por el camino:

| Parte | Título | Contenido |
|-------|--------|-----------|
| **Part 1** | [From Bare Metal to Proxmox]({% post_url es/2026-04-12-ad-dfir-lab-part1-proxmox %}) | Servidor Hetzner, rescue system, instalar Proxmox VE con ZFS |
| **Part 2** | [The Seven Kingdoms: Deploying Windows VMs]({% post_url es/2026-04-12-ad-dfir-lab-part2-windows-vms %}) | Crear VMs, autounattend, VirtIO drivers |
| **Part 3** | [Beyond the Wall: pfSense, VLANs and Network Segmentation]({% post_url es/2026-04-12-ad-dfir-lab-part3-pfsense %}) | pfSense, VLAN 10/20, NAT, WireGuard |
| **Part 4** | [Crowning the Domain Controllers: AD, Forests and Trusts]({% post_url es/2026-04-13-ad-dfir-lab-part4-goad %}) | GOAD, dominios, forests, cross-trust |
| **Part 5** | [The Smallfolk: Users, Groups and Vulnerabilities]({% post_url es/2026-04-13-ad-dfir-lab-part5-users-vulns %}) | Catálogo de usuarios, grupos, AS-REP, Kerberoast, ADCS, ACLs |
| **Part 6** | [Ravens and Whispers: Audit Configuration]({% post_url es/2026-04-13-ad-dfir-lab-part6-audit %}) | Sysmon, audit policy, PowerShell logging, auditd |
| **Part 7** | [The Night King Rises: Kali as Attack Platform]({% post_url es/2026-04-13-ad-dfir-lab-part7-kali %}) | Herramientas ofensivas, configuración, AS-REP roast test |
| **Part 7.5** | [Mantener vivos los Siete Reinos: Licencias Eval y Longevidad del Laboratorio]({% post_url es/2026-04-13-ad-dfir-lab-part7-5-licenses %}) | Test empírico de eval wall-clock, límites de rearm, alertas Telegram |
| **Part 8** | [Un Día en el Reino: Generando Dos Años de Ruido Histórico]({% post_url es/2026-04-13-ad-dfir-lab-part8-historical-noise %}) | Día-como-iteración, calendario español, personas, viaje en reloj paralelo, traspié con wlms |
| **Part 9** | [Recolectando la Evidencia: Pipeline de Imagen Forense]({% post_url es/2026-04-15-ad-dfir-lab-part9-forensic-imaging %}) | Clones ZFS, dd + zstd streaming por SSH, benchmark real 52m 42GB |
| **Part 10** | Fire and Blood: Attack Scenarios and Forensic Analysis | Ataques, exportar imágenes, analizar con masstin |

## Coste

| Concepto | Coste/mes |
|----------|-----------|
| Hetzner AX41-NVMe (64 GB RAM, 2x512 GB NVMe) | 38 EUR |
| Licencias Windows (evaluación, reset con ZFS snapshot) | 0 |
| Proxmox VE (community edition) | 0 |
| GOAD + herramientas | 0 (open source) |
| **Total** | **38 EUR/mes** |

## Repositorio

Los scripts están en GitHub: [ad-dfir-lab](https://github.com/jupyterj0nes/ad-dfir-lab).

---

*Siguiente: [Part 1: From Bare Metal to Proxmox]({% post_url es/2026-04-12-ad-dfir-lab-part1-proxmox %})*
