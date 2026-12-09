---
layout: post
title: "AD DFIR Lab, Part 5. The Smallfolk: Users, Groups and Vulnerabilities in GOAD"
date: 2026-04-13 11:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part5-users-vulns/
lang: en
ref: case-ad-dfir-lab-part5
tags: [dfir, active-directory, goad, kerberoasting, asrep, adcs, acl, lab]
description: "Complete catalog of the lab: 46 users across 3 domains, hierarchical groups and the intentional pre-built vulnerabilities: AS-REP Roasting, Kerberoasting, delegation, abusable ACLs, ADCS ESC1-ESC13, MSSQL linked servers and more."
comments: true
---

*This is Part 5 of the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. We catalog everything GOAD creates inside the domains: users, groups and vulnerabilities, and how they fit together to form realistic attack chains.*

## The users of the three domains

After GOAD's 16 playbooks there are 46 users spread across three domains. Each one has a specific role in the attack chains.

### sevenkingdoms.local (forest root: Lannisters, Baratheons and advisors)

| User | Group | Role in the story |
|------|-------|-------------|
| `tywin.lannister` | Lannister | Lannister patriarch |
| `jaime.lannister` | Lannister | Kingsguard |
| `cersei.lannister` | Lannister | Queen |
| `tyron.lannister` | Lannister | Hand |
| `robert.baratheon` | Baratheon | King |
| `joffrey.baratheon` | Baratheon | Prince |
| `renly.baratheon` | Baratheon | Brother |
| `stannis.baratheon` | Baratheon | Brother |
| `petyer.baelish` | Smallcouncil | Master of Coin |
| `lord.varys` | Smallcouncil | Master of Whispers |
| `maester.pycelle` | Smallcouncil | Grand Maester |

### north.sevenkingdoms.local (child domain: House Stark and Night's Watch)

| User | Group(s) | Notes |
|------|----------|-------|
| `eddard.stark` | Stark | Head of House. LSA Secrets on winterfell (`FightP3aceAndHonor!`) |
| `catelyn.stark` | Stark | |
| `robb.stark` | Stark | LSA Secrets on winterfell (`sexywolfy`), from the scheduled task `responder_bot` |
| `sansa.stark` | Stark | Kerberoastable (SPN `HTTP/eyrie.north.sevenkingdoms.local`) |
| `arya.stark` | Stark | |
| `brandon.stark` | Stark | AS-REP Roastable (`DoesNotRequirePreAuth=True`) |
| `rickon.stark` | Stark | |
| `hodor` | Stark | "Brainless Giant" |
| `jon.snow` | Stark, Night Watch | Kerberoastable (SPN `CIFS/thewall`, `HTTP/thewall`). Constrained delegation to winterfell |
| `samwell.tarly` | Night Watch | Password in description: `Heartsbane`. Delegated permissions on GPO `StarkWallpaper` |
| `jeor.mormont` | Night Watch, Mormont | Local admin on castelblack. `_L0ngCl@w_` in SYSVOL script.ps1 |
| `sql_svc` | (service) | Kerberoastable (MSSQLSvc on castelblack) |

### essos.local (second forest: Targaryens and Dothraki)

| User | Role |
|------|------|
| `daenerys.targaryen` | Queen across the narrow sea |
| `viserys.targaryen` | Brother |
| `khal.drogo` | Khal |
| `jorah.mormont` | Exiled knight |
| `missandei` | Advisor. AS-REP Roastable |
| `drogon` | Dragon (service account) |
| `sql_svc` | Kerberoastable (MSSQLSvc on braavos) |

## Notable groups

| Domain | Group | Members or use |
|--------|-------|----------------|
| sevenkingdoms.local | `Lannister` | tywin, jaime, cersei, tyron |
| sevenkingdoms.local | `Baratheon` | robert, joffrey, renly, stannis |
| sevenkingdoms.local | `Smallcouncil` | baelish, varys, pycelle |
| north.sevenkingdoms.local | `Stark` | all Starks + jon.snow |
| north.sevenkingdoms.local | `Night Watch` | jon.snow, samwell.tarly, jeor.mormont |
| north.sevenkingdoms.local | `Mormont` | jeor.mormont |
| north.sevenkingdoms.local | `AcrossTheSea` | (used in SID history attacks toward essos) |
| essos.local | `Targaryen` | daenerys, viserys |
| essos.local | `Dothraki` | khal.drogo |
| essos.local | `Unsullied` | (Daenerys's army) |

## Catalog of vulnerabilities

To read the commands in this section you need to know three names that keep coming up:

- `Password` is a placeholder: replace it with the user's real password.
- `users.txt` is a list of user names, one per line. The ones in the tables above will do.
- `hashes.txt` is the file where you save the hashes printed by the previous command.

The Windows events that must be enabled to see these attacks in the logs afterwards are covered in [Part 6]({% post_url en/2026-04-13-ad-dfir-lab-part6-audit %}).

### 1. Kerberos: AS-REP Roasting

If a user has `DoesNotRequirePreAuth=True`, an unauthenticated attacker can request an AS-REP ticket that carries material encrypted with that user's NTLM hash. That material is cracked offline with hashcat.

| Domain | User |
|--------|------|
| north.sevenkingdoms.local | brandon.stark |
| essos.local | missandei |

The attack, from Kali:
```bash
impacket-GetNPUsers north.sevenkingdoms.local/ -usersfile users.txt -no-pass -dc-ip 192.168.10.11
hashcat -m 18200 hashes.txt rockyou.txt
```

### 2. Kerberos: Kerberoasting

For a user account with SPNs you can request Service Tickets encrypted with the user's password hash (not the machine account's). This is cracked offline too.

| Domain | User | SPN |
|--------|------|-----|
| north | sansa.stark | `HTTP/eyrie.north.sevenkingdoms.local` |
| north | jon.snow | `CIFS/thewall.north...`, `HTTP/thewall.north...` |
| north | sql_svc | `MSSQLSvc/castelblack.north...` (x2) |
| essos | sql_svc | `MSSQLSvc/braavos.essos.local` (x2) |

The attack:
```bash
impacket-GetUserSPNs -request -dc-ip 192.168.10.11 north.sevenkingdoms.local/brandon.stark:Password
hashcat -m 13100 hashes.txt rockyou.txt
```

### 3. Delegation

Delegation lets a service act on behalf of a user towards another service. Kerberos implements it with two extensions: with **S4U2Self** the service obtains a ticket to itself in the name of any user, and with **S4U2Proxy** it exchanges that for a ticket to the service it is allowed to delegate to.

There is unconstrained delegation on `WINTERFELL$` (the DC02 computer account), which has `TrustedForDelegation=True`. Any service ticket that reaches this DC can be stored and reused.

And there is constrained delegation on two accounts:
- `jon.snow` → `CIFS/winterfell` (can impersonate any user to the DC's CIFS share)
- `CASTELBLACK$` → `HTTP/winterfell` (the castelblack computer can impersonate toward the DC's HTTP)

### 4. Abusable ACLs (GenericAll / WriteDacl / DCSync paths)

An ACL is the permission list of an AD object. `GenericAll` is full control over the object. `WriteDacl` lets you change that list, and so grant yourself any permission.

GOAD creates several ACL abuse chains. They are checked with BloodHound:

```bash
bloodhound-python -d sevenkingdoms.local -u brandon.stark -p Password \
    -ns 192.168.10.11 -c all --zip
```

Then, in BloodHound, mark the users as "Owned" and run the "Shortest Path from Owned" query to "Domain Admins".

### 5. ADCS ESC1-ESC13

GOAD installs Active Directory Certificate Services on DC01 and SRV03, and adds vulnerable templates on DC03 (`essos.local`):

| Template | Vulnerability |
|----------|---------------|
| ESC1 | Subject Alternative Name spoofing: any authenticated user can request a cert "impersonating" another user |
| ESC2 | Any Purpose EKU: cert usable for any purpose, including authentication |
| ESC3 | Certificate Request Agent: allows requesting certs on behalf of other users |
| ESC3-CRA | ESC3 + Certificate Request Agent |
| ESC4 | Vulnerable template ACL: allows modifying the template |
| ESC9 | No Security Extension: cert doesn't include the user's SID, allows spoofing |
| ESC13 | Issuance Policies linked to AD groups |

They are enumerated with Certipy (on current Kali the executable is called `certipy-ad`; it comes up in Part 7):
```bash
certipy find -u brandon.stark@north.sevenkingdoms.local -p Password \
    -dc-ip 192.168.10.12 -vulnerable -stdout
```

### 6. MSSQL linked servers (cross-forest)

`SRV02` (castelblack, forest 1) has a linked server to `BRAAVOS` (forest 2). It lets you pivot over MSSQL from one forest to the other without needing an explicit computer-level trust.

`xp_cmdshell` is a SQL Server procedure that runs operating system commands. It ships disabled, which is why the chain enables it first:
```sql
-- From SQL Server on castelblack
EXEC ('SELECT @@VERSION') AT [BRAAVOS]

-- Enable xp_cmdshell on braavos through the linked server
EXEC ('EXEC sp_configure ''show advanced options'', 1; RECONFIGURE;
       EXEC sp_configure ''xp_cmdshell'', 1; RECONFIGURE;') AT [BRAAVOS]

-- Execute commands on braavos
EXEC ('EXEC xp_cmdshell ''whoami''') AT [BRAAVOS]
```

### 7. Credentials in SYSVOL

GOAD creates two scripts with hardcoded credentials in the `north.sevenkingdoms.local` SYSVOL share. The first is `\\winterfell\SYSVOL\north.sevenkingdoms.local\scripts\script.ps1`:
```powershell
# fake script in netlogon with creds
$task = '/c TODO'
$taskName = "fake task"
$user = "NORTH\jeor.mormont"
$password = "_L0ngCl@w_"
# passwords in sysvol still ...
```

The second is `\\winterfell\SYSVOL\north.sevenkingdoms.local\scripts\secret.ps1`, which contains an encrypted secret with the encryption key right next to it (the classic mistake of keeping the key next to the lock).

### 8. GPP passwords (MS14-025), added by hand

Since GOAD doesn't include it, we added by hand a "Corporate Local Admins" GPO whose Groups.xml contains a classic `cpassword`. `gpp-decrypt` decodes it to `Password123!`.

The path is `\\kingslanding\SYSVOL\sevenkingdoms.local\Policies\{GUID}\Machine\Preferences\Groups\Groups.xml`.

### 9. Scheduled tasks with cached credentials (LSA Secrets)

Two scheduled tasks on winterfell store credentials in LSA Secrets, which are extracted with mimikatz (`privilege::debug` and then `lsadump::secrets`, as two separate commands):

| Task | User | Password |
|------|------|----------|
| `responder_bot` | north\robb.stark | `sexywolfy` |
| `ntlm_bot` | north\eddard.stark | `FightP3aceAndHonor!` |

### 10. Cross-forest trust abuse

Between `sevenkingdoms.local` ↔ `essos.local` there is a bidirectional trust, which allows:
- Enumerating objects in the other forest
- Cross-realm Kerberos service ticket
- SID History injection (if you get admin on one side)

SID History is an attribute that keeps the old identifiers of an account migrated from another domain. If the SID of a privileged group is injected into it, the account inherits that group's permissions.

### 11. IIS + WebDAV + ASP upload

`SRV02` has IIS installed with a vulnerable website that allows uploading ASP files. It is there for web shell testing.

### 12. GPO abuse

The `StarkWallpaper` GPO exists on `north.sevenkingdoms.local`, and `samwell.tarly` has modify permissions on it. An attacker with access to samwell can add tasks to the GPO that execute on all domain computers.

## Accounts with known passwords

So that the teaching attacks work, GOAD sets predictable passwords. Those of the users in the table appear in `rockyou.txt` or are obvious derivatives. The last three rows, the domain admins, are the exception: they do not follow that pattern and are here as a lab reference.

| User | Known password |
|------|----------------|
| `robb.stark` | `sexywolfy` |
| `eddard.stark` | `FightP3aceAndHonor!` |
| `samwell.tarly` | `Heartsbane` (in description) |
| `jeor.mormont` | `_L0ngCl@w_` |
| sevenkingdoms domain admin | `8dCT-DJjgScp` |
| north domain admin | `NgtI75cKV+Pu` |
| essos domain admin | `Ufe-bVXSx9rk` |

The rest have strong random passwords, meant to be found through the attacks (Kerberoasting, AS-REP, etc.).

## Typical attack chains

### Scenario 1: Unauth → Domain Admin (Kerberos only)

1. AS-REP roast `brandon.stark` (no credentials needed) → password
2. With brandon.stark, Kerberoast `jon.snow` → password
3. With jon.snow, abuse constrained delegation S4U2Self+S4U2Proxy → TGS as Administrator to CIFS/winterfell
4. Access as admin to DC02 → DCSync → entire domain

### Scenario 2: Cross-forest MSSQL pivot

1. Compromise web shell on SRV02 (IIS + ASP upload)
2. Pivot to local MSSQL on castelblack (jon.snow is sysadmin)
3. Use linked server to BRAAVOS (essos.local)
4. Execute xp_cmdshell on braavos → access to the second forest

### Scenario 3: ADCS ESC1

1. Any authenticated user on essos.local
2. Enumerate with Certipy → detect ESC1 template
3. Request cert with `-upn administrator@essos.local`
4. Authenticate with the cert → administrator ticket
5. DCSync essos.local

## Lab verification

All of the above has been checked with commands in the lab itself. For example, the Stark group:

```powershell
PS C:\> Get-ADGroupMember -Identity Stark
Name          objectClass
----          -----------
arya.stark    user
eddard.stark  user
catelyn.stark user
robb.stark    user
sansa.stark   user
brandon.stark user
rickon.stark  user
hodor         user
jon.snow      user
```

---

*Next: [Part 6: Ravens and Whispers: Audit Configuration with Sysmon and auditd](/en/laboratorio/ad-dfir-lab-part6-audit/)*

*Previous: [Part 4: Crowning the Domain Controllers: AD with GOAD]({% post_url en/2026-04-13-ad-dfir-lab-part4-goad %})*
