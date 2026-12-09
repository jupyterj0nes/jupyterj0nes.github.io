---
layout: post
title: "AD DFIR Lab, Part 4. Crowning the Domain Controllers: Active Directory con GOAD"
date: 2026-04-13 10:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part4-goad/
lang: es
ref: case-ad-dfir-lab-part4
tags: [dfir, active-directory, goad, ansible, kerberos, lab]
description: "Desplegamos los dos forests del lab usando los playbooks de GOAD. DC01 promovido a sevenkingdoms.local, DC02 a north.sevenkingdoms.local (child), DC03 a essos.local (segundo forest) y un cross-forest trust bidireccional."
comments: true
---

*Esta es la Part 4 de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). Desplegamos toda la estructura de Active Directory: dos forests, un child domain y el cross-forest trust.*

## Por qué GOAD

[GOAD (Game of Active Directory)](https://github.com/Orange-Cyberdefense/GOAD) de Orange Cyberdefense es el proyecto open source de referencia para entornos vulnerables de AD. Está testeado y mantenido, y reproduce decenas de vulnerabilidades que se ven en entornos de verdad: AS-REP Roasting, Kerberoasting, ADCS ESC1-ESC13, abuso de ACLs, cross-forest trust attacks, MSSQL trusted links, etc.

No tenía sentido escribirlo nosotros desde cero. Ya está hecho, y lo ha probado a fondo una empresa que vive de pentestear AD.

## El plan: usar los playbooks e ignorar el launcher

GOAD tiene un launcher en Python (`goad.py`) que lo orquesta todo: provisiona las VMs con Terraform/Vagrant para el provider que elijas (AWS, Azure, Proxmox, VMware...) y luego ejecuta los playbooks de Ansible.

Nosotros ya tenemos las VMs, así que nos saltamos el launcher y usamos los playbooks directamente, con un inventory propio que apunta a nuestras IPs. Es más rápido y da más control.

Antes, algo de vocabulario. Un **forest** (bosque) es el contenedor de más alto nivel de una instalación de Active Directory. Un **domain** vive dentro, y un forest puede tener varios en un árbol padre/hijo (aquí `north` es hijo de `sevenkingdoms`). Un **trust** es un enlace que permite a las cuentas de un dominio o forest autenticarse contra otro. Nuestro lab tiene un trust bidireccional entre los dos forests, que es lo que hace posibles los ataques cross-forest. A lo largo de esta parte, los VM IDs `101`-`108` se refieren a los hosts de la tabla de VMs de la Part 2.

Y de la herramienta: **Ansible** configura máquinas en remoto a partir de ficheros YAML llamados **playbooks**, y el **inventory** es el fichero que le dice sobre qué máquinas actuar y cómo conectarse a ellas.

Al saltarnos el launcher, sus dos dependencias hay que instalarlas a mano: clonar GOAD y poner Ansible en el host Proxmox.

```bash
git clone https://github.com/Orange-Cyberdefense/GOAD /root/GOAD
apt-get install -y ansible python3-pip
pip3 install --break-system-packages pywinrm
```

## Adaptar las IPs

GOAD upstream espera unas IPs concretas, y las nuestras no coincidían todas:

| Host | IP GOAD | IP nuestra (antes) |
|------|---------|-------------------|
| dc01 (kingslanding) | 192.168.10.10 | 192.168.10.10 ✓ |
| dc02 (winterfell) | 192.168.10.11 | 192.168.10.11 ✓ |
| dc03 (meereen) | 192.168.10.12 | 192.168.10.13 ✗ |
| srv02 (castelblack) | 192.168.10.22 | 192.168.10.12 ✗ |
| srv03 (braavos) | 192.168.10.23 | 192.168.10.14 ✗ |
| ws01 (highgarden) | 192.168.10.31 | 192.168.10.20 ✗ |
| lx01 (oldtown) | 192.168.10.32 | DHCP ✗ |

Tres las habíamos puesto mal y dos eran extras de las extensiones de GOAD que no conocíamos. Lo arreglamos renumerando nuestras VMs para que coincidan con GOAD upstream, y así no hay que tocar ningún archivo de GOAD.

```bash
# Reconfigurar IPs via guest agent (ejemplo)
qm guest exec 103 -- powershell -Command '
    $a = Get-NetAdapter | Where-Object { $_.Status -eq "Up" } | Select-Object -First 1
    Get-NetIPAddress -InterfaceIndex $a.ifIndex -AddressFamily IPv4 | Remove-NetIPAddress -Confirm:$false
    Remove-NetRoute -InterfaceIndex $a.ifIndex -Confirm:$false
    New-NetIPAddress -InterfaceIndex $a.ifIndex -IPAddress 192.168.10.22 -PrefixLength 24 -DefaultGateway 192.168.10.1
'
```

**Ojo**: si la IP nueva usa el mismo gateway que la vieja, `New-NetIPAddress` falla con "Instance DefaultGateway already exists". Hay que borrar antes la ruta con `Remove-NetRoute`.

## Inventory adaptado

Los playbooks de GOAD dan por hecho que en el inventory hay muchos grupos concretos: `parent_dc`, `child_dc`, `dc`, `iis`, `mssql`, `adcs`, `trust`, `defender_on/off`, `update`, `no_update`, `laps_*`, etc. Si te falta alguno, los playbooks se lo saltan sin avisar y no ejecutan lo que toca.

Lo más limpio es copiar los grupos completos de `/root/GOAD/ad/GOAD/data/inventory` y sobrescribir solo las connection vars con las nuestras:

```ini
[default]
dc01 ansible_host=192.168.10.10 dns_domain=dc01 dict_key=dc01
dc02 ansible_host=192.168.10.11 dns_domain=dc01 dict_key=dc02
srv02 ansible_host=192.168.10.22 dns_domain=dc02 dict_key=srv02
dc03 ansible_host=192.168.10.12 dns_domain=dc03 dict_key=dc03
srv03 ansible_host=192.168.10.23 dns_domain=dc03 dict_key=srv03
ws01 ansible_host=192.168.10.31 dns_domain=dc01 dict_key=ws01 ansible_winrm_transport=ntlm
lx01 ansible_host=192.168.10.32 dict_key=lx01

[windows]
dc01
dc02
srv02
dc03
srv03
ws01

[windows:vars]
ansible_user=vagrant
ansible_password=vagrant
ansible_connection=winrm
ansible_winrm_transport=basic
ansible_port=5985
ansible_winrm_scheme=http

[linux]
lx01

[linux:vars]
ansible_connection=ssh
ansible_user=ubuntu
ansible_python_interpreter=/usr/bin/python3

# === Grupos GOAD (de ad/GOAD/data/inventory) ===
[domain]
dc01
dc02
dc03
srv02
srv03

[parent_dc]
dc01
dc03

[child_dc]
dc02

[trust]
dc01
dc03

[adcs]
dc01
srv03

[iis]
srv02

[mssql]
srv02
srv03

# ... y muchos más
```

El bloque está cortado: el resto de grupos se copian tal cual del fichero de GOAD indicado arriba. Nuestro inventory se guarda en `/root/lab/goad/inventory`, que es la ruta que usaremos al lanzar los playbooks.

## El problema del DNS antes de tener DNS

`build.yml`, el primer playbook, necesita instalar `NuGet` desde la PowerShell Gallery, y falla con esto:

```
Install-PackageProvider : No match was found for the specified search criteria
for the provider 'NuGet'. The package provider requires 'PackageManagement'
and 'Provider' tags.
```

El motivo es que las VMs tienen como DNS `192.168.10.10` (DC01), pero DC01 todavía no es servidor DNS. Eso lo configura `ad-parent_domain.yml`. Sin un DNS que funcione, las VMs no pueden resolver `powershellgallery.com` ni descargar nada.

Se arregla poniendo 8.8.8.8 como DNS temporal en todas las VMs Windows. GOAD cambiará el DNS más tarde, cuando promueva los DCs:

```bash
for VMID in 101 102 103 104 105 106; do
    qm guest exec $VMID -- powershell -Command '
        Set-DnsClientServerAddress -InterfaceIndex (Get-NetAdapter |
            Where-Object { $_.Status -eq "Up" } | Select -First 1).ifIndex `
            -ServerAddresses 8.8.8.8,1.1.1.1
    '
done
```

En el inventory hay que poner además `force_dns_server=no`, para que GOAD no nos lo resetee.

## La cadena de playbooks

Para el lab "GOAD" (el completo, con dos forests, child y trust) el orden es este:

```
1.  build.yml          — common settings, keyboard, DNS
2.  ad-servers.yml     — hostname/timezone setup
3.  ad-parent_domain.yml — promueve DC01 + DC03 a Domain Controllers
4.  ad-child_domain.yml  — promueve DC02 como child de sevenkingdoms.local
5.  wait5m.yml         — espera replicación del child domain
6.  ad-members.yml     — une SRV02 y SRV03 a sus dominios
7.  ad-trusts.yml      — establece cross-forest trust
8.  ad-data.yml        — crea usuarios, grupos, OUs (los Stark, Targaryen, etc.)
9.  ad-gmsa.yml        — Group Managed Service Accounts
10. laps.yml           — LAPS
11. ad-relations.yml   — group memberships
12. adcs.yml           — Active Directory Certificate Services con templates vulnerables
13. ad-acl.yml         — ACLs abusables (DCSync paths, GenericAll, etc.)
14. servers.yml        — IIS, MSSQL, file shares
15. security.yml       — Defender configuration
16. vulnerabilities.yml — configuración vulnerable final
```

Cada uno se lanza desde la carpeta de playbooks del repo de GOAD (`/root/GOAD/ansible`), pasándole nuestro inventory:
```bash
ansible-playbook -i /root/lab/goad/inventory build.yml
```

## Snapshots durante el deploy

Antes de cada playbook delicado hacemos un snapshot ZFS, para poder revertir si algo se rompe:

```bash
for VMID in 100 101 102 103 104 105 106 107 108; do
    qm snapshot $VMID parent-domains-up \
        --description "After ad-parent_domain.yml: 2 forests created"
done
```

Los snapshots de ZFS son instantáneos y casi no ocupan espacio, hasta que el contenido cambia mucho. Si el siguiente playbook rompe algo, con `qm rollback` vuelves al estado anterior en segundos. La sintaxis es `qm rollback <VMID> <nombre-del-snapshot>`, una vez por VM.

## Resultado tras los primeros 7 playbooks

Después de ejecutar de `build.yml` a `ad-trusts.yml`:

```powershell
# En DC01 (kingslanding)
PS> (Get-WmiObject Win32_ComputerSystem).Domain
sevenkingdoms.local

# En DC03 (meereen)  
PS> (Get-WmiObject Win32_ComputerSystem).Domain
essos.local

# En DC02 (winterfell)
PS> (Get-WmiObject Win32_ComputerSystem).Domain
north.sevenkingdoms.local

# Trust verificado
PS> Get-ADTrust -Filter *
Name: essos.local
Direction: BiDirectional
Source: sevenkingdoms.local
Target: essos.local
TrustType: Forest
```

Con eso la estructura de AD ya está entera y funcionando:

```
Forest 1: sevenkingdoms.local
├── sevenkingdoms.local
│   └── DC01 (kingslanding) — Root DC, ADCS pendiente
└── north.sevenkingdoms.local
    ├── DC02 (winterfell) — Child DC
    └── SRV02 (castelblack) — member server

Forest 2: essos.local
└── essos.local
    ├── DC03 (meereen) — Root DC
    └── SRV03 (braavos) — member server

         ↕ Cross-forest trust ↕
```

Quedan los playbooks de datos (`ad-data.yml`, `ad-relations.yml`, `ad-acl.yml`), que crean a Jon Snow, Sansa Stark, Daenerys, Brandon Stark y los demás personajes, con sus passwords débiles a propósito y sus ACLs abusables. Después van `adcs.yml`, `servers.yml` y `vulnerabilities.yml`, que terminan la configuración vulnerable.

---

*Siguiente: [Part 5: The Smallfolk: usuarios, grupos y vulnerabilidades en GOAD](/es/laboratorio/ad-dfir-lab-part5-users-vulns/)*

*Anterior: [Part 3: Beyond the Wall: pfSense, VLANs and Network Segmentation]({% post_url es/2026-04-12-ad-dfir-lab-part3-pfsense %})*
