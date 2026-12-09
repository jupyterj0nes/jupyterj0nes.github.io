---
layout: post
title: "AD DFIR Lab, Part 6. Ravens and Whispers: Configuración de auditoría con Sysmon y auditd"
date: 2026-04-13 12:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part6-audit/
lang: es
ref: case-ad-dfir-lab-part6
tags: [dfir, sysmon, auditd, audit-policy, powershell-logging, lab]
description: "Auditoría de las 7 máquinas del dominio para que los ataques dejen artefactos forenses: Sysmon con sysmon-modular en Windows, auditd con 50 reglas DFIR en Linux, PowerShell logging completo y tamaños de log calculados para un servidor con poco disco."
comments: true
---

*Esta es la Part 6 de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). Aquí se configura toda la auditoría antes de lanzar los ataques, porque un ataque hecho sin ella no deja rastro que analizar.*

## Por qué auditar antes de atacar

Un lab DFIR sin auditoría es como investigar un crimen sin cámaras de seguridad: los ataques ocurren, pero cuando llegas a investigar no queda nada. Por eso esta parte va antes de los ataques (Part 10). Primero se instrumentan las máquinas y después se atacan, y así los artefactos están ahí cuando toca analizarlos.

En Windows se captura esto:

- Sysmon con `sysmon-modular` de olafhartong (2704 líneas de reglas)
- Windows Advanced Audit Policy vía `auditpol` (no GPO)
- PowerShell logging: Script Block (4104), Module (4103), Transcription
- Command line en 4688
- Logs operacionales: WinRM, WMI-Activity, TaskScheduler

Y en Linux:

- auditd con 50 reglas DFIR (exec, auth, sudo, ssh, sssd, systemd, cron, priv esc)
- journald persistente en `/var/log/journal/`

## Windows: Sysmon con sysmon-modular

El Sysmon que trae GOAD es de 2021 (v13) y usa la config SwiftOnSecurity. Aquí va la última versión de Sysmon (v15+) con sysmon-modular de Olaf Hartong, que cubre mejor las técnicas MITRE ATT&CK modernas.

```bash
# En el host Proxmox
cd /root/lab/audit
wget https://download.sysinternals.com/files/Sysmon.zip
wget https://raw.githubusercontent.com/olafhartong/sysmon-modular/master/sysmonconfig.xml
# 2704 líneas de reglas con mapping a MITRE ATT&CK
```

El playbook de Ansible instala Sysmon en las 6 Windows VMs. Las dos últimas tareas usan `sysmon_svc`, una variable que rellena una tarea anterior del playbook (aquí no se muestra) al comprobar si el servicio de Sysmon ya existe:

```yaml
- name: Copy Sysmon.zip to Windows VM
  ansible.windows.win_copy:
    src: /root/lab/audit/Sysmon.zip
    dest: 'C:\sysmon\Sysmon.zip'

- name: Unzip Sysmon
  community.windows.win_unzip:
    src: 'C:\sysmon\Sysmon.zip'
    dest: 'C:\sysmon'

- name: Copy sysmon-modular config
  ansible.windows.win_copy:
    src: /root/lab/audit/sysmonconfig.xml
    dest: 'C:\sysmon\sysmonconfig.xml'

- name: Install Sysmon (first time)
  ansible.windows.win_command: 'C:\sysmon\Sysmon64.exe -accepteula -i C:\sysmon\sysmonconfig.xml'
  when: sysmon_svc.exists is not defined or not sysmon_svc.exists

- name: Update Sysmon config (if already installed)
  ansible.windows.win_command: 'C:\sysmon\Sysmon64.exe -c C:\sysmon\sysmonconfig.xml'
  when: sysmon_svc.exists is defined and sysmon_svc.exists
```

Si es una instalación nueva usa `-i`. Si Sysmon ya estaba instalado usa `-c`, que actualiza la config sin reinstalar.

### Eventos de Sysmon que captura la config modular

| ID | Evento | Para qué |
|----|--------|----------|
| 1 | ProcessCreate | Con command line. Es la base de todo el análisis |
| 3 | NetworkConnect | Conexiones salientes |
| 7 | ImageLoaded | DLLs cargadas (detección de DLL sideloading) |
| 8 | CreateRemoteThread | Inyección de procesos |
| 10 | ProcessAccess | Apertura de handles a otros procesos (mimikatz → lsass.exe) |
| 11 | FileCreate | Creación de archivos en paths sospechosos |
| 13 | RegistryValueSet | Modificación del registro (persistencia) |
| 22 | DnsQuery | Resolución DNS, de lo mejor que hay para detectar C2 |

Dos términos de la tabla. `lsass.exe` es el proceso de Windows que guarda en memoria las credenciales de las sesiones abiertas, y por eso es el objetivo de mimikatz. C2 (*command and control*) es el servidor desde el que el atacante da órdenes a los equipos comprometidos.

Después de los ataques habrá miles de estos eventos en `Microsoft-Windows-Sysmon/Operational` (en disco, el fichero `Microsoft-Windows-Sysmon%4Operational.evtx`).

## Windows Advanced Audit Policy

Sysmon no lo capta todo. Los eventos de Kerberos (4768, 4769), los logons (4624, 4625) y DCSync (4662) viven en Security.evtx. DCSync es el ataque en el que alguien se hace pasar por un controlador de dominio para extraer hashes de contraseñas por el protocolo de replicación. Windows agrupa estos eventos en *subcategorías* de auditoría, más finas que las categorías de nivel superior, y cada una hay que activarla explícitamente con `auditpol`:

```yaml
- name: Enable Account Logon auditing (4768-4776 Kerberos)
  ansible.windows.win_shell: |
    auditpol /set /subcategory:"Credential Validation" /success:enable /failure:enable
    auditpol /set /subcategory:"Kerberos Authentication Service" /success:enable /failure:enable
    auditpol /set /subcategory:"Kerberos Service Ticket Operations" /success:enable /failure:enable

- name: Enable DS Access (4662 — DCSync detection)
  ansible.windows.win_shell: |
    auditpol /set /subcategory:"Directory Service Access" /success:enable /failure:enable
    auditpol /set /subcategory:"Directory Service Changes" /success:enable /failure:enable
    auditpol /set /subcategory:"Directory Service Replication" /success:enable /failure:enable
```

El bloque muestra dos de las ocho categorías. Las demás se activan igual: una línea `auditpol /set /subcategory:"..."` por cada subcategoría.

Estas son las categorías activadas, todas con Success y Failure. En la tabla, TGT es el ticket inicial que Kerberos entrega al usuario cuando se autentica, y TGS es el ticket que se pide después para acceder a un servicio concreto:

| Categoría | Eventos importantes |
|-----------|---------------------|
| Account Logon | 4768 (TGT request), 4769 (TGS request), 4771, 4776 |
| Logon/Logoff | 4624 (success), 4625 (failure), 4634, 4647, 4648, 4672 (special) |
| Object Access | 5140/5145 (file share), 4656 (handle), 4663 (access) |
| DS Access | 4662 (DCSync detection) |
| Detailed Tracking | 4688 (process creation), 4689 (termination) |
| Privilege Use | 4673, 4674 |
| Account Management | 4720-4738 (user changes), 4726 (delete) |
| Policy Change | 4719, 4907 |

### Command line en 4688

Por defecto el Event 4688 solo registra el nombre del ejecutable, no los argumentos. Para DFIR así no sirve, porque lo que necesitas ver es qué parámetros usó el atacante. Se activa con una clave de registro:

```yaml
- name: Enable command line in 4688
  ansible.windows.win_regedit:
    path: HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit
    name: ProcessCreationIncludeCmdLine_Enabled
    data: 1
    type: dword
```

Sin la clave verías `powershell.exe` pero no `powershell.exe -enc SQBFAHgA...`. Con ella queda registrado el payload completo.

## PowerShell logging

Los atacantes usan PowerShell para todo, y sin su logging pierdes la mitad de los artefactos de un incidente moderno. Tiene tres niveles:

```yaml
# Script Block Logging — Event 4104 (el más importante)
- ansible.windows.win_regedit:
    path: HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging
    name: EnableScriptBlockLogging
    data: 1
    type: dword

# Module Logging — Event 4103 (todos los módulos)
- ansible.windows.win_regedit:
    path: HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ModuleLogging
    name: EnableModuleLogging
    data: 1
    type: dword

- ansible.windows.win_regedit:
    path: HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ModuleLogging\ModuleNames
    name: '*'
    data: '*'
    type: string

# Transcription — archivos de texto con todo lo escrito
- ansible.windows.win_regedit:
    path: HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\Transcription
    name: EnableTranscripting
    data: 1
    type: dword

- ansible.windows.win_regedit:
    path: HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\Transcription
    name: OutputDirectory
    data: 'C:\PSTranscripts'
    type: string
```

Lo que registra cada uno:

- Event 4104: cualquier bloque de script que PowerShell ejecuta (incluso si está obfuscado con Base64, se decodifica antes del log)
- Event 4103: cada comando individual de cada módulo
- Transcription: archivos de texto en `C:\PSTranscripts` con toda la sesión

## Tamaño de los logs con disco limitado

El servidor Hetzner tiene 2×512 GB NVMe en RAID1, con ~310 GB libres en el pool ZFS tras crear todas las VMs. Los logs crecen rápido si no se les pone un límite.

El cálculo, conservador, por VM y en total:

| Log | Por VM | Total 6 Windows |
|-----|--------|-----------------|
| Security | 512 MB | 3 GB |
| Sysmon | 512 MB | 3 GB |
| PowerShell Operational | 256 MB | 1.5 GB |
| WinRM Operational | 128 MB | 768 MB |
| WMI-Activity | 128 MB | 768 MB |
| TaskScheduler | 128 MB | 768 MB |
| Subtotal Windows | ~1.6 GB | ~10 GB |
| auditd Linux | - | 600 MB |
| journald | - | 500 MB |
| Total | | ~11 GB |

Con 310 GB libres en ZFS, el ratio de seguridad es ~28x, margen de sobra.

```yaml
# Tamaños aplicados con wevtutil
- ansible.windows.win_shell: wevtutil sl Security /ms:536870912
- ansible.windows.win_shell: wevtutil sl Microsoft-Windows-Sysmon/Operational /ms:536870912
- ansible.windows.win_shell: wevtutil sl Microsoft-Windows-PowerShell/Operational /ms:268435456
```

Los primeros tamaños que puse (1GB cada uno) eran excesivos para un lab en un único servidor con disco limitado: aquella primera iteración llegaba a ~24 GB de logs potenciales. Me di cuenta al revisar los ratios de disco antes de lanzar los ataques y bajé los valores. **Calcula siempre el peor caso antes de activar auditoría completa en un entorno con disco limitado.**

## Linux: auditd con reglas DFIR

En Ubuntu (LNX01) va `auditd`, con reglas pensadas para DFIR y no para cumplimiento. `auditd` es el servicio de auditoría del kernel de Linux: registra las llamadas al sistema y los accesos a ficheros que le indiques con reglas. En Ubuntu las reglas se guardan en un fichero `.rules` dentro de `/etc/audit/rules.d/` y se cargan al reiniciar el servicio. El bloque muestra una parte de las 50:

```
## ======= AUTHENTICATION =======
-w /etc/passwd -p wa -k identity
-w /etc/shadow -p wa -k identity
-w /etc/sudoers -p wa -k identity
-w /etc/sudoers.d/ -p wa -k identity

## ======= PROCESS EXECUTION =======
-a always,exit -F arch=b64 -S execve -k exec
-a always,exit -F arch=b32 -S execve -k exec

## ======= SUDO (uid != euid = escalated) =======
-a always,exit -F arch=b64 -S execve -C uid!=euid -F euid=0 -k sudo_exec

## ======= SSH =======
-w /etc/ssh/sshd_config -p wa -k sshd
-w /root/.ssh/ -p wa -k root_ssh

## ======= PRIVILEGE ESCALATION =======
-w /bin/su -p x -k priv_esc
-w /usr/bin/sudo -p x -k priv_esc
-w /usr/bin/pkexec -p x -k priv_esc

## ======= KERNEL MODULES =======
-a always,exit -F arch=b64 -S init_module -S delete_module -k modules

## ======= SSSD / KERBEROS =======
-w /etc/sssd/ -p wa -k sssd
-w /etc/krb5.conf -p wa -k kerberos
-w /etc/krb5.keytab -p wa -k kerberos

## ======= CRON / SYSTEMD =======
-w /etc/cron.d/ -p wa -k cron
-w /etc/crontab -p wa -k cron
-w /var/spool/cron/ -p wa -k cron
-w /etc/systemd/ -p wa -k systemd
```

Son 50 reglas en total, cada una con su key, que es por lo que luego se filtra:

```bash
# Buscar ejecuciones privilegiadas
sudo ausearch -k sudo_exec --start recent

# Buscar modificaciones a /etc/passwd
sudo ausearch -k identity

# Buscar intentos de autenticación SSSD
sudo ausearch -k sssd
```

### Tamaño de auditd y journald

auditd queda configurado para 600MB en total (200MB × 3 archivos) con rotación automática:

```
max_log_file = 200
num_logs = 3
max_log_file_action = ROTATE
```

journald se deja persistente, para que sobreviva a los reboots, y limitado a 500 MB:

```ini
[Journal]
SystemMaxUse=500M
MaxRetentionSec=30day
Storage=persistent
```

## Comprobación después del despliegue

```bash
# Sysmon corriendo en Windows
ansible -i goad/inventory dc01 -m win_shell -a '(Get-Service sysmon64).Status'
# Running

# Cantidad de eventos Sysmon capturados ya
ansible -i goad/inventory dc01 -m win_shell -a '(Get-WinEvent -ListLog Microsoft-Windows-Sysmon/Operational).RecordCount'
# 1660

# Audit policy activa
ansible -i goad/inventory dc01 -m win_shell -a 'auditpol /get /category:* | Select-String "Success and Failure"'
# System Integrity         Success and Failure
# Logon                    Success and Failure
# Process Creation         Success and Failure
# ...

# auditd en Linux
ssh ubuntu@192.168.10.32 'sudo auditctl -l | wc -l'
# 50
```

Con esto las 7 máquinas del dominio quedan instrumentadas. Cuando se lancen los ataques en la Part 10, cada técnica dejará huellas en los EVTX y en los logs, que después se pueden analizar con herramientas como [masstin](https://github.com/jupyterj0nes/masstin).

Antes de seguir, toma un snapshot de todas las VMs en este estado y llámalo `audit-configured`, con `qm snapshot` como en la Part 4. La Part 7 vuelve a él.

---

*Siguiente: [Part 7: The Night King Rises: Kali como plataforma de ataque](/es/laboratorio/ad-dfir-lab-part7-kali/)*

*Anterior: [Part 5: The Smallfolk: Users, Groups and Vulnerabilities]({% post_url es/2026-04-13-ad-dfir-lab-part5-users-vulns %})*
