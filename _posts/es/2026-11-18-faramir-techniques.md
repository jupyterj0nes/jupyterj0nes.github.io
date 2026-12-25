---
layout: post
title: "faramir: todos los sitios donde mira"
short: "Las técnicas de persistencia que revisa, en Windows y Linux"
date: 2026-11-18 23:58:00 +0100
last_modified_at: 2026-12-25
category: tools
section: faramir
order: 20
lang: es
ref: tool-faramir-techniques
tags: [faramir, persistencia, registro, servicios, com, winlogon, cron, systemd, dfir]
description: "El catálogo de lo que faramir revisa: claves de arranque, servicios, tareas, secuestros de DLL, depuradores, extensiones del shell, proveedores de credenciales y la persistencia de Linux, con lo que pesa cada cosa en un caso real."
comments: true
image: /assets/images/social/faramir.png
---
Si tienes una fila del CSV, pega el campo `artifact` en el buscador de fichas. Para empezar por el sistema operativo o una familia de técnicas, usa el [atlas](#atlas). Cada punto lleva a una o varias fichas de Faramir 1.0.4.

{% include faramir-route.html %}

Dos notas para leer las tablas:

- **ATT&CK** es el catálogo público de MITRE de técnicas de ataque. Cada técnica tiene un identificador, como T1547.001, que puedes buscar en [attack.mitre.org](https://attack.mitre.org/) para ver en qué consiste.
- Lo que va en `letra de código` es el nombre de la clave o del valor del registro (o del fichero) que se revisa. No hace falta saberse la ruta completa: cada fila de la timeline dice, en su última columna de evento, de qué fichero y de qué clave se leyó. Las tablas que no tienen columna «Dónde» son las que ya nombran el sitio en la primera.

Antes, una cifra para situarse. En el caso de nuestro laboratorio (siete máquinas) salieron 6 162 entradas de 41 tipos distintos. Así se reparten las más numerosas:

| Tipo | Entradas |
|---|---|
| Servicios de Windows | 2 745 |
| `ServiceDll` de servicios | 883 |
| Tareas programadas (registro y XML) | 900 |
| Servicios, sockets y timers de systemd | 521 |
| DLL de extensiones de directiva de grupo | 263 |
| Extensiones del shell | 211 |
| Ayudantes de netsh | 160 |
| Claves Run | 6 |

Casi el 60 % de las entradas son servicios y sus DLL. Las claves Run, que es por donde empieza cualquiera que busque a mano, son seis entradas entre seis mil. Lo que plantó el laboratorio estaba en una de esas seis y en una de las 900 tareas.

{% include faramir-atlas.html %}

En la ventana cada uno de estos sitios es una tesela de su máquina, con sus entradas escritas y lo que marcó el hunt lo primero. Este es el controlador de dominio de un caso público, The Stolen Szechuan Sauce; cómo se llega ahí está en [la ventana, paso a paso](/es/tools/faramir-window/).

[![Un controlador de dominio en el explorador de faramir: una tesela por técnica, con los servicios que hacen echo a una tubería con nombre, coreupdater.exe y una clave Run que arranca un PowerShell oculto arriba de las suyas](/assets/images/faramir/explorer-host.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/explorer-host.webp)

Un clic en el nombre de una tesela abre la técnica como lista de todo lo que la máquina tiene de ella:

{% include clip.html tool="faramir" name="s407-technique" %}

Las técnicas de Linux de más abajo son teselas del mismo tipo. Las flechas pasan de máquina en máquina:

{% include clip.html tool="faramir" name="s408-next-host" %}

## Arranque automático

Lo que se ejecuta al encender o al iniciar sesión, sin más condiciones.

| Qué | Dónde | ATT&CK |
|---|---|---|
| Claves Run, RunOnce, RunEx, RunOnceEx | HKLM, la vista de 32 bits y cada perfil de usuario | T1547.001 |
| Carpetas de Inicio | Los ficheros de cada carpeta Startup | T1547.001 |
| Carpeta de Inicio redirigida | `Shell Folders` apuntando la carpeta a otro sitio | T1547.001 |
| `Policies\Explorer\Run` | La clave Run de las directivas | T1547.001 |
| Active Setup | `StubPath` | T1547.014 |
| Salvapantallas | `SCRNSAVE.EXE` por usuario | T1546.002 |
| `Windows\Load` y `Windows\Run` | Las claves heredadas del Explorador | T1547 |
| AutoRun de `cmd.exe` | Se ejecuta cada vez que se abre una consola | T1546 |
| Perfiles de PowerShell | Cada `*profile.ps1` | T1546.013 |
| Windows Terminal | `startOnUserLogin` | T1547 |

## Inicio de sesión y credenciales

Sitios que se cargan dentro del proceso de inicio de sesión. Quien se instala aquí suele ver contraseñas.

| Qué | Dónde | ATT&CK |
|---|---|---|
| Winlogon | `Userinit`, `Shell`, `mpnotify`, `Notify` | T1547.004 |
| Script de logon | `UserInitMprLogonScript` | T1037.001 |
| Paquetes de LSA | Autenticación, seguridad y notificación | T1547.002, T1556.002 |
| Proveedores de seguridad | DLL de SSP fuera de las de fábrica | T1547.005 |
| Proveedores de red | `NetworkProvider\Order` y la DLL de cada uno | T1556.008 |
| Proveedores de credenciales | Los que no son de Microsoft | T1556 |
| Escritorio remoto | `InitialProgram`, `StartupPrograms` | T1547 |
| Modo seguro | `AlternateShell` | T1547 |
| Winlogon, los demás valores | `Taskman`, `VMApplet`, `AppSetup`, `GinaDLL`, `System`, `UIHost` | T1547.004 |
| Herramientas de accesibilidad de la pantalla de inicio de sesión | `Accessibility\ATs`: lo que arranca cada herramienta (`StartExe`) | T1546.008 |
| Plugins de un controlador de dominio, de DNS y de lsass | `DirectoryServiceExtPt`, `LsaDbExtPt`, `ServerLevelPluginDll`, `LsaExtensionConfig` | T1547.008, T1574 |

## Servicios y tareas

| Qué | Dónde | ATT&CK |
|---|---|---|
| Servicios | `ImagePath` de cada servicio del ControlSet activo | T1543.003 |
| DLL de servicio | `ServiceDll`, en el servicio y en `Parameters` | T1543.003 |
| Comando de fallo | `FailureCommand`: lo que se ejecuta si el servicio se cae | T1543.003 |
| Tareas programadas | La caché del registro y el XML del disco | T1053.005 |
| `BootExecute` | Lo que se ejecuta antes de que arranque Windows | T1542.003 |
| Scripts de directiva de grupo | Arranque, apagado, logon y logoff | T1037.001 |
| Trabajos de BITS | La cola de BITS (`qmgr.db`): el programa que un trabajo lanza al terminar, y los trabajos que solo descargan | T1197 |
| Suscripciones a eventos de WMI | El repositorio WMI (`OBJECTS.DATA`): lo que ejecuta un consumidor y la consulta que lo dispara | T1546.003 |
| Controlador de telemetría | `AppCompatFlags\TelemetryController`: comandos que el Compatibility Appraiser ejecuta como SYSTEM | T1053.005 |
| Programa de verificación de arranque | `BootVerificationProgram\ImagePath` y `ServiceControlManagerExtension` | T1547 |
| [Módulos de IIS](/es/artifacts/faramir/windows-iis-modules/) | Registro y activación de módulos nativos o administrados. Comprueba el ámbito efectivo de la aplicación. | T1505.004 |
| [Controladores de IIS](/es/artifacts/faramir/windows-iis-handlers/) | Asignación entre ruta, verbo y controlador. El historial puede conservar entradas eliminadas. | T1505.004, T1505.003 |
| [machineKey de ASP.NET](/es/artifacts/faramir/windows-iis-machine-key/) | Parámetros explícitos de validación o cifrado. Revisa el alcance de la configuración. | T1606¹ |

¹ Faramir asocia esta configuración con T1606. La presencia de una clave explícita por sí sola no demuestra falsificación.

## DLL que alguien carga por ti

No ejecutan nada por sí mismos: consiguen que un proceso legítimo cargue una DLL.

| Qué | ATT&CK |
|---|---|
| `AppInit_DLLs` (respetando si está activado) | T1546.010 |
| `AppCertDlls` | T1546.009 |
| Secuestro de COM: `InprocServer32` y `LocalServer32` en las clases del usuario | T1546.015 |
| Redirecciones `TreatAs` de COM | T1546.015 |
| Extensiones del shell: BHO, menús contextuales, iconos superpuestos | T1546.015 |
| Ayudantes de netsh | T1546.007 |
| Monitores de impresión | T1547.010 |
| Proveedores de hora de W32Time | T1547.003 |
| Extensiones de directiva de grupo | T1547 |
| `hhctrl.ocx` y el ayudante de CHM | T1546.015 |
| `COR_PROFILER`, `CORECLR_PROFILER` y `APPDOMAIN_MANAGER_ASM` / `APPDOMAIN_MANAGER_TYPE` de .NET | T1574.012, T1574.014 |
| App Paths | T1546 |
| `ShellServiceObjectDelayLoad` | T1547 |
| DLL de lenguaje natural sustituida: `StemmerDLLPathOverride`, `WBDLLPathOverride` | T1546 |
| Procesadores de impresión que no son `winprint.dll` | T1547.012 |
| `AutodialDLL` de Winsock | T1574 |
| Proveedores de Winsock: `Protocol_Catalog9`, `NameSpace_Catalog5` | T1546 |
| Proveedores de AMSI que no son Windows Defender | T1546 |
| Códecs y drivers multimedia: `Drivers32` | T1546 |
| `Font Drivers` | T1547 |
| DLL de contadores de rendimiento: `Performance\Library` | T1546 |
| Bibliotecas de Oracle de MSDTC: `MSDTC\MTxOCI` | T1574.001 |
| Manejadores del Liberador de espacio en disco: `Explorer\VolumeCaches` | T1546 |

## Depuradores

Windows permite decir «cuando arranque este programa, lanza antes este otro». Pensado para depurar; perfecto para quedarse.

| Qué | ATT&CK |
|---|---|
| Image File Execution Options: `Debugger` | T1546.012 |
| `SilentProcessExit`: `MonitorProcess` | T1546.012 |
| `AeDebug` | T1546 |
| Depurador de cuelgues de WER | T1546 |
| Shims de aplicación: `AppCompatFlags\InstalledSDB` y `Custom` | T1546.011 |
| Depurador administrado de .NET: `DbgManagedDebugger` | T1546 |

El caso clásico es un `Debugger` sobre `sethc.exe`: cinco pulsaciones de Mayús en la pantalla de inicio de sesión y se abre una consola como SYSTEM.

## Aplicaciones

| Qué | ATT&CK |
|---|---|
| Asociaciones de fichero que no son las de fábrica (`exefile`, `batfile`, `txtfile`…) | T1546.001 |
| Complementos de Office y de Outlook, XLL de Excel | T1137.006 |
| Extensiones de navegador: forzadas por directiva y las de cada perfil de Chromium y Firefox, con su origen y sus permisos de riesgo | T1176 |
| DLL de prueba de Office: `Office test\Special\Perf` | T1137.002 |
| Páginas de inicio de Outlook (`WebView`, `Today`) y `LoadMacroProviderOnBoot` | T1137.004, T1137 |

## Linux

Sobre una imagen con ext4 o XFS, una raíz montada o un triage de UAC.

| Área | Qué revisa |
|---|---|
| Programado | `crontab`, `cron.d`, crontabs de usuario, `cron.hourly` a `cron.monthly`, anacron |
| systemd | Servicios, timers, sockets, paths, generadores |
| Shell y sesión | `/etc/profile`, `profile.d`, `bashrc`, `zshrc`, `rc.local`, autoarranque XDG |
| Acceso | `authorized_keys`, `AuthorizedKeysCommand`, `ForceCommand`, sudoers con `NOPASSWD` y cambios de `Defaults`, `pam_exec`, `pam_permit` mal colocado, módulos de PAM cargados desde una ruta propia |
| Núcleo y bibliotecas | `ld.so.preload`, módulos cargados al arrancar, comandos `install` de modprobe, acciones `RUN` de udev |
| Paquetes | Hooks de APT |
| `at` | Trabajos en la cola de `at` (`/var/spool/at`), cada uno con lo que ejecuta, para quién y cuándo |
| Scripts de arranque, de inicio de sesión y de red | Scripts de init de SysV (`/etc/init.d`), `update-motd.d`, dispatcher de NetworkManager, hooks de ifupdown y dhclient, `/etc/ssh/sshrc` y `~/.ssh/rc`, scripts de sesión X (`.xprofile`, `.xsession`, `.xinitrc`) |
| Cuentas | Cuentas de `/etc/passwd` con UID 0 que no son root |
| Enlazador y programas auxiliares del núcleo | Carpetas añadidas en `ld.so.conf`; `kernel.core_pattern` enviado a un programa, `kernel.modprobe` y `kernel.hotplug` fijados en un fichero de sysctl |
| logrotate | Los scripts (`postrotate`, `prerotate`…) de `/etc/logrotate.conf` y `/etc/logrotate.d` |
| polkit | Reglas que responden sí: ficheros `.rules` que devuelven `polkit.Result.YES`, secciones `.pkla` con `Result…=yes` |
| Plugins de paquetes | Los plugins en Python de dnf y yum |
| git | Hooks que no son los de ejemplo de git; claves de configuración que hacen que git ejecute un programa (`core.hooksPath`, `core.fsmonitor`, `core.sshCommand`, alias que empiezan por `!`) |
| Python | Líneas de un fichero `.pth` de `site-packages` que empiezan por `import` |
| Cargador de arranque | `init=` y `rdinit=` en las líneas de comandos del núcleo de GRUB |
| initramfs | Lo que contiene `/boot/initrd.img-*`: los scripts que ejecuta, un `ld.so.preload` dentro, un fichero que aparece dos veces con contenidos distintos |
| Estado vivo | Procesos ejecutando un binario borrado, ejecución desde `/tmp` |
| Navegadores | Extensiones de Chromium y Firefox de cada perfil, y las que fuerza una directiva |

Para leer la configuración entera de un Linux, y no solo lo que persiste, está [etcdump](/es/tools/etcdump-linux-configuration/).

## Lo que ya no está

Cada técnica de arriba se busca también en lo borrado:

- **Celdas libres de los hives.** Claves y valores borrados, recolocados en su ruta y pasados por las mismas comprobaciones.
- **Copias de sombra.** Lo que estaba en una instantánea y no está en el volumen vivo.
- **El diario de ext4.** Ficheros borrados o reescritos en los sitios de persistencia de Linux.
- **`--carve`.** Hives enteros recuperados de los bytes de la imagen.
- **Registros de transacciones del registro.** El dato anterior de un valor, y claves y valores que el hive ya no tiene.
- **Ficheros borrados de NTFS.** Tareas programadas, entradas de Inicio y scripts de directiva de grupo: leídos del registro de `$MFT`, con el nombre sacado del índice de la carpeta y la fecha del diario de cambios y de `$LogFile`.
- **Registros de eventos.** Servicios instalados (7045, 4697), tareas creadas, modificadas o borradas (4698, 4702, 4699) y consumidores de WMI enlazados a un filtro (5861) que el sistema ya no tiene; con `--carve`, también de trozos de registros de eventos que ya no están en ningún log.

En el caso del laboratorio fueron 44 entradas de persistencia borradas y 3 que solo estaban en la copia de sombra. Son muchas menos que las claves borradas que se recuperan de un hive, porque la mayoría de esas claves no son sitios de persistencia.

## Ejecutar solo una parte

Cada técnica es una acción que se puede lanzar suelta, poniendo su nombre al final:

```bash
faramir -f disco.E01 -o tareas.csv get-scheduled-tasks
faramir -d triage/ -o linux.csv get-linux-persistence
```

Sin acción, las ejecuta todas. Todas las acciones empiezan por `get-` y se llaman como lo que revisan: `get-run`, `get-windows-services`, `get-com-hijacking`. La lista completa la da `faramir --help`, y la tabla que empareja cada técnica con su acción está en [`docs/techniques.md`](https://github.com/jupyterj0nes/faramir/blob/main/docs/techniques.md), en GitHub.

## Lo que no revisa

- **Firmware y arranque.** Nada por debajo del sistema operativo: ni UEFI ni el sector de arranque. En Linux sí lee `init=` en las líneas de comandos del núcleo de GRUB y lo que contiene el initramfs.
- **macOS.**

El código y la documentación completa están en [GitHub](https://github.com/jupyterj0nes/faramir).
