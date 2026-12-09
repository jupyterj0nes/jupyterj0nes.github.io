---
layout: post
title: "AD DFIR Lab, Parte 8. Un Día en el Reino: Generando Dos Años de Ruido Histórico"
date: 2026-04-13 18:30:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part8-historical-noise/
lang: es
ref: case-ad-dfir-lab-part8
tags: [dfir, lab, active-directory, forensics, python, proxmox]
description: "Dos años de actividad corporativa sintética sobre un AD limpio: viaje hacia atrás en el reloj, un planner con una iteración por día, calendario español con vacaciones y eventos narrativos, tres tropiezos (el shutdown de wlms.exe, el drift del reloj en Linux y las personas nocturnas invisibles) y una regeneración final que cubre 7 VMs en 3 dominios."
comments: true
---

*Esta es la Parte 8 de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). Aquí un snapshot estéril, `clean-ad`, se convierte en `noisy-ad-2years`, un dataset que parece un dominio con dos años de uso en una empresa.*

Esta parte es un diario de construcción y no un procedimiento paso a paso: cuenta qué se diseñó, qué falló y cómo se arregló, en el orden en que pasó. Los scripts viven en `/root/lab/phase10` en el servidor, el directorio desde el que se lanza el run más abajo. Lo que se construye aquí es el andamiaje y una primera versión con 11 personas humanas y actividad mínima. Lo que falta está en "Lo que queda por hacer".

Este es el vocabulario que se repite:

| Término | Qué significa |
|---|---|
| Persona | Un usuario simulado, con su horario, sus vacaciones y sus fechas de alta y baja |
| Round | Una tanda de actividad dentro de un día simulado. Cada día tiene de 1 a 4 |
| Participante | Una pareja (VM, persona) dentro de un round |
| Stub | Actividad de relleno. En vez de trabajo real de usuario, cada participante solo escribe un fichero marker y una línea en `heartbeat.log` |
| Marker (o sentinel marker) | El fichero pequeño que deja cada participante. Prueba que ese round se ejecutó en esa VM con esa fecha |
| Checkpoint | El fichero JSON donde se guarda el progreso para poder reanudar |
| Hook | El punto del código donde más adelante se enchufará actividad real |
| Drift | Lo que se desvía el reloj de una VM respecto a la hora real |
| Ephemeral | Modo en el que phase10 guarda su estado en un directorio temporal en lugar de en el checkpoint principal |

## Por qué hace falta ruido de fondo

Un laboratorio DFIR que solo tiene ataques, sin ruido de base, vale para enseñar pero no para entrenar. Una investigación de verdad es un 95% de actividad normal de usuario y un 5% de señal de ataque escondida dentro, y lo que se entrena es a ver esa señal a través del ruido. Si los únicos eventos de un DC son los de los cuatro domain admins que sembraste y el único Kerberoast de prueba, todo destaca y todo parece sospechoso, porque no está pasando nada más.

Para eso está la Fase 10, que genera dos años de historia corporativa simulada por todo el bosque: logons en los DCs de cincuenta usuarios con horarios realistas, creación de ficheros en shares, historial de navegación, sesiones MSSQL, tareas programadas, prefetch, shellbags de usuario, todo lo que un dominio de dos años debería tener. El resultado final es un snapshot `noisy-ad-2years` que vive al lado de `clean-ad`.

El mecanismo es el viaje en el tiempo del reloj. Por cada día simulado, phase10 retrasa el reloj de cada VM a esa fecha, ejecuta una tanda de actividad para que Windows selle sus eventos de log con ella, adelanta el reloj un día y repite, caminando desde hace dos años hasta hoy. Congelar el reloj en el pasado tiene un extra: la ejecución no gasta las licencias de evaluación de Windows, que solo cuentan tiempo real transcurrido.

Cada uno de los dos snapshots sirve para una cosa:

| Snapshot | Para qué sirve |
|---|---|
| `clean-ad` | Aprender cómo se ve cada TTP aislado. Sin distracciones y determinista |
| `noisy-ad-2years` | Threat hunting realista. El mismo Kerberoast, pero escondido entre 700+ días de eventos 4769 legítimos de decenas de usuarios |

## Las restricciones del diseño

Estas son las restricciones que marcaron el diseño.

Dos años tienen que parecer dos años, no 730 copias del mismo día. Fines de semana, festivos, puentes, vacaciones de agosto, la semana de Navidad, cierres de trimestre, nuevos hires, gente que se va, baja maternal, cambios de horario por promociones: todo tiene que verse en el EVTX resultante.

Tiene que ser idempotente y reanudable. El run dura muchas horas y va a fallar: Kerberos va a dar timeout, los guest agents van a colgarse, el host va a tener un hipo. Cada etapa tiene que ser crash-safe y cada relanzamiento tiene que retomar exactamente donde quedó.

No puede tocar las licencias eval. El laboratorio corre con ISOs de evaluación de Windows, y un run de 10 horas que queme 10 horas de eval es un desastre. El viaje hacia atrás en el reloj lo da gratis, *en teoría*.

Y las VMs tienen que ser coherentes entre sí. Cuando la simulación dice "son las 2024-10-15 09:23" en el round N, todos los VMs deben coincidir en esa hora, porque si no los tickets Kerberos del futuro lo invalidan todo.

## La unidad es un día de calendario

Mi primer boceto fue un plan con `step_days = 4`: 182 iteraciones, cada una poniendo el reloj 4 días por delante del anterior. Salía más barato, pero a un analista forense le saltaría a la vista:

```
Eventos Sysmon por día:
2024-04-13 → 47
2024-04-17 → 52
2024-04-21 → 49
2024-04-25 → 51
(nada en medio)
```

En cuanto alguien haga `Group-Object { $_.TimeCreated.Date }`, el patrón periódico delata que es sintético. Ninguna empresa trabaja en ráfagas de 30 segundos cada cuatro días.

Así que lo descarté y rehice el modelo con una iteración por día de calendario. Son 730 días, de 2024-04-13 a 2026-04-12, todos ejecutados y cada uno con un *perfil* derivado del calendario:

```yaml
workday_high:     4 rounds, intensidad 100%   # cierres de trimestre, deadlines
workday_normal:   3 rounds,  70%              # L-V regular
workday_low:      2 rounds,  40%              # viernes por la tarde, puentes
weekend:          1 round,   10%              # backup nocturno + on-call
holiday:          1 round,    5%              # solo jobs automatizados
summer_reduced:   2 rounds,  25%              # todo agosto
winter_holidays:  1 round,   10%              # 22-dic → 02-ene
```

Cada round elige un timestamp aleatorio dentro de un rango horario objetivo, con ±45 minutos de jitter, así que dos días workday_normal consecutivos nunca caen a la misma hora. Dentro de un round la actividad corre 30-60 segundos reales mientras el reloj avanza por sí solo desde el inicio del round. Una ráfaga de eventos recibe así timestamps T, T+1s, T+3s, T+42s, que parecen una sesión de usuario y no un montón de eventos disparados en el mismo segundo.

Los festivos también se ejecutan. El día de Navidad no se salta: dispara un round a las 04:11 UTC con un único participante (el backup automatizado), que produce un evento en el EVTX. El analista que recorre el timeline ve un valle el 25 de diciembre, no un hueco. Un hueco es una red flag, mientras que un valle es lo que se ve en una empresa.

Con cada persona pasa lo mismo. Catelyn Stark (la usuaria de RRHH) tiene baja maternal del 2025-04-20 al 2025-10-15 en su YAML de persona. Durante esos seis meses su `active_on(date)` devuelve False y el planner no emite ningún participante con su nombre en ninguna VM. Su último logon queda visible en el Security log del DC y su vuelta aparece seis meses después. Quien corra `last-login-per-user.ps1` ve esa historia tal cual.

## El calendario español

La narrativa es la de una empresa española, así que los festivos son los nacionales de España:

```yaml
- 2024-05-01 Día del Trabajador
- 2024-08-15 Asunción
- 2024-10-12 Fiesta Nacional
- 2024-11-01 Todos los Santos
- 2024-12-06 Constitución
- 2024-12-08 Inmaculada
- 2024-12-25 Navidad
- 2025-01-01 Año Nuevo
- 2025-01-06 Reyes
- 2025-04-18 Viernes Santo
... etc
```

A eso se suman dos bloques estacionales (todo agosto reducido, y del 22-dic al 02-ene reducido) y la detección automática de "puentes": lunes precedidos de un weekend con festivo y viernes seguidos de uno. Un día que es puente se degrada a `workday_low` con intensidad 40%.

Este es el histograma que sale para un run de dos años:

```
workday_normal       432
weekend              181
summer_reduced        60
holiday               20
winter_holidays       20
workday_low           11
workday_high           6
```

## Personas con narrativa

El roster de validación son seis usuarios (el set completo de 46 de GOAD se enchufa cuando la mecánica esté probada). Cada persona tiene un horario base y fechas de alta y baja en la empresa, y puede tener vacaciones y cambios de horario en fechas concretas:

```yaml
- id: jon.snow
  role: SysAdmin
  workstation: 106
  schedule: {start: 9, end: 18}
  workdays: [mon, tue, wed, thu, fri]
  vacations:
    - {start: "2024-08-05", end: "2024-08-23"}     # verano
    - {start: "2025-12-22", end: "2026-01-05"}     # navidad

- id: samwell.tarly
  role: Developer
  linux_host: 107
  active_from: "2024-09-01"                         # contratado a medio camino
  ...

- id: stannis.baratheon
  role: Compliance
  active_to: "2025-09-15"                           # dejó la empresa

- id: catelyn.stark
  role: HR
  vacations:
    - {start: "2025-04-20", end: "2025-10-15"}      # baja maternal

- id: arya.stark
  role: Developer
  schedule: {start: 22, end: 26}                    # turno de noche (22→02)
  schedule_changes:
    - from: "2025-10-16"
      schedule: {start: 10, end: 19}                # promoción → turno de día
```

Esta es la *capa narrativa*. Cada uno de estos patrones deja una huella forense que se puede buscar:

| Patrón | Huella |
|---|---|
| Nuevos hires | El primer 4624 de samwell en DC01 es a las 2024-09-02 10:14, y antes no existe nada suyo. Una query de "primera aparición" lo saca en el mes correcto |
| Bajas | El último evento Security de stannis es el 2025-09-15 sobre las 17:00. Después de esa fecha su cuenta sigue en AD pero no se autentica nunca. `(Get-ADUser stannis -Properties LastLogonDate).LastLogonDate` te da la fecha exacta de salida |
| Baja maternal | catelyn genera eventos de 2024-04-13 hasta su baja (2025-04-20), luego nada, y otra vez eventos desde 2025-10-16, el día siguiente al fin de la baja. Son seis meses de silencio |
| Promoción | arya genera eventos 22:00-02:00 en LNX01 de 2024-04 hasta 2025-10-16, y a partir de ahí eventos 10:00-19:00. Su horario cambia en un único día y de forma permanente |

## El orchestrator

`phase10.py` corre en el host Proxmox. A cada VM se llega vía `qm guest exec` (virtio-serial), que no depende del reloj. SSH y WinRM se rompen en cuanto el reloj cruza una ventana de validez de certificado, pero a virtio-serial le da igual qué hora marque.

El modelo de estado tiene tres niveles:

```
run
└── days[]                 # 730 entradas, una por día de calendario
    └── rounds[]           # 1-4 por día, según el perfil
        └── participants[] # unidades de trabajo (vm, persona)
```

Cada nivel tiene `status ∈ {pending, in_progress, done, failed}`. El checkpoint es un único fichero JSON que se reescribe (atómicamente, vía `tmp + os.replace + fsync`) después de cada transición. Un crash deja el checkpoint válido anterior intacto. Un resume lee el checkpoint, busca el primer día `!done`, dentro de él el primer round `!done`, y en ese round empieza por el primer participante `!done`. Retoma así justo donde murió.

El bucle principal envuelve cada `qm guest exec` en un retry con backoff exponencial. SIGINT y SIGTERM pasan por un signal handler que llama a `emergency_restore()`, que reactiva NTP y fuerza una resincronización en cada VM antes de que el proceso salga. Así ninguna VM se queda abandonada en 2024.

## Paralelismo por VM dentro de cada round

La primera versión del bucle iteraba VMs secuencialmente dentro de cada round. En un workday_normal con 3 rounds × 5 participantes cada uno, eso son 15 llamadas secuenciales a `qm guest exec`, unos ~60 segundos por día. Extrapolado, 730 días × 60s dan más de 12 horas para el run completo.

Dentro de un round, los participantes en VMs distintos son independientes: tienen relojes distintos, payloads de actividad distintos y ningún estado compartido. Los que están en el mismo VM comparten reloj y tienen que seguir corriendo secuencialmente. El refactor agrupa los participantes pendientes por VM y reparte un worker thread por VM:

```python
with ThreadPoolExecutor(max_workers=len(by_vm)) as executor:
    futures = [executor.submit(_run_vm_in_round, vmid, parts)
               for vmid, parts in by_vm.items()]
    for future in as_completed(futures):
        status, _vm, detail = future.result()
```

De paso salió otra optimización. Todos los participantes de un round en un VM comparten el mismo timestamp, así que basta un solo `disarm + set_clock` por VM y por round en lugar de uno por participante. Eso recortó otro ~30% del tiempo de round.

Los writes del checkpoint se protegen con un `threading.RLock` para mantener la coherencia con acceso concurrente. El lock es reentrante porque algunos métodos (por ejemplo `mark_day_failed`) llaman a otros métodos con lock, y con un Lock plano eso causaría un deadlock.

La ETA final para un run desde cero es de ~9-10 horas, no las 4-5 que yo había calculado con demasiado optimismo. El mínimo por round lo fija el trabajo secuencial de clock-set del VM más lento, que son ~10 segundos por muchos threads que le eches. Aun así, 10 horas caben en una noche y el run es reanudable, así que un hipo a la mitad no es fatal.

## Alertas por Telegram con el bot de la Parte 7.5

La [Parte 7.5]({% post_url es/2026-04-13-ad-dfir-lab-part7-5-licenses %}) ya montó un bot de Telegram para el mantenimiento de licencias, y la Fase 10 lo reutiliza. Un pequeño `lib/notifier.py` lee `/root/lab/config/telegram.conf` y dispara mensajes en estos momentos:

- arranque del run: "Phase 10 starting, N days total, resume point..."
- cada 25 días completados: progreso y conteo de fallos
- error: "error on day X"
- abort: "phase 10 aborted, reason..."
- complete: "phase 10 complete, snapshot `noisy-ad-2years` taken"

Todas las llamadas son best-effort y no bloquean: un send de Telegram fallido loguea un warning pero nunca lanza una excepción, porque el run no puede depender de que haya conectividad de red al exterior. Es un `curl` con timeout máximo de 10 segundos envuelto en try/except.

## La validación que falló a las tres horas

Antes de comprometerme con 10 horas de generación corrí 5 días de validación para probar que el bucle funciona. Salieron limpios: 5/5 días, 11 rounds, 53 participantes, cero fallos. La [Parte 7.5]({% post_url es/2026-04-13-ad-dfir-lab-part7-5-licenses %}) acaba diciendo "el test empírico probó que la eval de Windows se basa en reloj real y el viaje hacia atrás nunca consume tiempo de eval". Lancé el run completo.

A las 3 horas llegó un ping de Telegram con 361 fallos y current_day = 102. Cada round estaba fallando con timeouts de `wait_agent` en los mismos tres VMs: DC01 (101), SRV02 (103), WS01 (106). Cuando me conecté por SSH y corrí `qm status`, esos tres estaban `stopped`. Los otros cuatro (DC02, DC03, SRV03, LNX01) estaban `running`. Lo que tenían en común los tres caídos es que reciben tráfico en cada round, porque alojan las personas `system.replication` / `system.backup` y todas las workstations humanas.

Los tres VMs no los había parado yo, ni un `qmstop`, ni el OOM del host: `/var/log/pve/tasks` no mostraba shutdowns externos y dmesg estaba limpio. Los rearranqué y saqué el System log:

```
TimeCreated  : 5/31/2024 2:18:36 PM          # timestamp fake-past
Id           : 1074
ProviderName : User32
Msg          : wlms.exe has initiated the shutdown of KINGSLANDING
                on behalf of NT AUTHORITY\SYSTEM for the following
                reason: Other (Planned)
                Comment: The license period for this installation
                of Windows has expired. The operating system is
                shutting down.
```

El mensaje era el mismo en los tres VMs. WS01 murió en la fecha falsa 2024-05-17, y DC01 y SRV02 en la 2024-05-31, es decir, entre el ~día 30 y el ~día 50 del viaje en reloj. Los tres VMs no tocados seguían vivos porque no habían recibido suficientes manipulaciones de reloj como para disparar el umbral.

## En qué se equivocó la Parte 7.5 y cuál es la regla real

El test empírico de la Parte 7.5 fue así:

```
12:19:00  baseline   → 128506 minutos restantes
12:19:07  qm stop    → vm off durante exactamente 10 minutos reales
12:29:25  qm start   → 128496 minutos restantes   (delta -10 = tiempo real)
```

De ahí concluí "la eval de Windows se basa en reloj real, ergo el viaje hacia atrás es gratis". La conclusión es cierta a medias. Solo probé el caso en que el reloj avanzaba hacia adelante, y lo probé con la VM apagada. Nunca probé a poner yo el reloj hacia atrás, más allá de la fecha de instalación, con la VM corriendo. Eso es lo que hace la Fase 10 miles de veces, y el comportamiento es distinto.

Dentro de Windows pasa lo siguiente. El **Windows Licensing Monitoring Service** (`wlms.exe`, presente en todas las installs eval de Server 2019/2016 y Win10 Enterprise) corre un check periódico. Cuando dispara, calcula el grace period de eval a partir del reloj actual. Mover el reloj adelante y atrás rápido no lo crashea, porque wlms recalcula en su siguiente tick. Pero si `current_time < install_date` el cálculo sale negativo, el servicio lo interpreta como "licencia expirada" y llama a `InitiateSystemShutdown`.

No lo hace al instante. Por las fechas de los fallos (de 30 a 50 días de manipulación de reloj hacia atrás antes del primer shutdown), wlms parece acumular algún contador interno de confianza antes de actuar. Por eso el fallo es silencioso, llega con retardo y depende de cuánto se toca cada VM.

Visto el mecanismo, el fix es directo.

## El fix: desactivar wlms a nivel SCM

`wlms` es un servicio estándar de Windows y se desactiva como cualquier otro:

```powershell
Stop-Service -Name wlms -Force
Set-Service -Name wlms -StartupType Disabled
```

Con el StartType en `Disabled`, el Service Control Manager de Windows se niega a arrancarlo, venga la petición de donde venga: scheduled tasks, service triggers, servicios dependientes o un `net start` manual. El bloqueo lo impone el propio SCM, así que el servicio no puede arrancar. Y sin proceso `wlms.exe` no hay llamada a `InitiateSystemShutdown`.

Lo añadí a la función `disarm_time_sync()` de `lib/clock_control.py`, de modo que corre en cada clock set, de forma idempotente. Y tomé un nuevo snapshot `pre-noise` en los seis VMs Windows después de desactivar wlms, así que cualquier `qm rollback pre-noise` futuro mantiene el fix.

```
$ qm guest exec 106 -- powershell -Command "(Get-Service wlms).Status"
Stopped

$ qm guest exec 106 -- powershell -Command "(Get-Service wlms).StartType"
Disabled
```

También desactivé `sppsvc` (Software Protection Service) por si acaso, aunque en estas installs eval ya estaba parado por defecto.

## Nueva validación y relanzamiento del run completo

Con wlms desactivado en los 6 VMs Windows y el snapshot `pre-noise` vuelto a tomar, reseteé el checkpoint y repetí la validación: 4 días limpios, 0 fallos, todos los VMs vivos y wlms todavía `Stopped` después de cada round. Entonces lancé el run completo otra vez en tmux:

```bash
tmux new-session -d -s phase10 -c /root/lab/phase10 \
     "python3 phase10.py 2>&1 | tee -a state/phase10-fullrun.log"
```

La monitorización va por el bot de Telegram y algún `phase10.py --status` de vez en cuando. El run no depende de mi sesión SSH, ni de Claude, ni de nada más: el proceso es de tmux y systemd lo mantiene vivo entre logouts. Con el checkpoint y el signal handler, lo peor que puede hacer una interrupción es dejar el estado listo para recuperarse.

## Qué verifiqué en los primeros 5 días del stub run

Un paso atrás en la cronología: esta sección es de la validación de 5 días, anterior al run completo y a todo lo de wlms que acabas de leer.

Ya antes del crash de wlms había sacado pruebas forenses de que el mecanismo de viaje en reloj escribía bien en los logs de Windows. Esto es lo que había con solo 5 días de actividad stub (sin acciones de persona reales todavía, solo ficheros heartbeat):

| Capa de artefactos | Lo que encontré |
|---|---|
| NTFS `$STANDARD_INFORMATION` | heartbeat.log CreationTime 4/15/2024 9:35, markers con timestamps per-round en 2024 |
| Sysmon EVTX | 672 eventos en 5 días en WS01 (File Create, Process Create, Image Load, Registry, Pipe, DNS), todos con TimeCreated en 2024 |
| Security EVTX | 1088 eventos (4688, 4689, 4624, 4672...) en 2024 |
| System log | Eventos de clock-change registrados, entradas Kernel-General time change |
| PowerShell Operational | 84 × 4104 Script Block Logging entries capturando cada `Set-Date` que corrimos, backdated |
| Prefetch `.pf` | 6 ficheros prefetch con LastWriteTime en la ventana 2024-04, generados por el propio Windows mientras el reloj estaba puesto |
| Realismo de schedule de personas | En SRV02, el round a las 17:14 tenía tyron + system.backup pero no catelyn ni stannis (los dos acaban a las 17:00). El round a las 16:59 tenía los cuatro (todos aún dentro del corte de las 17:00). Los schedules se respetan al minuto |

Y el control negativo: DC02, DC03, SRV03 y LNX01, que no tenían personas asignadas esos 5 días, tuvieron cero eventos en la ventana 2024. El orchestrator toca exactamente lo que dice el plan y nada más.

## El primer run completo

Con wlms desactivado, el snapshot `pre-noise` vuelto a tomar y las 6 personas iniciales sobre 4 VMs tocadas, lancé el run completo otra vez en tmux. Acabó limpio en 7h 34m para los 730 días:

```
progress:           730/730 days done, 0 in-progress, 0 pending
failures logged:    0
rounds:             1683 / 1683
participants:       8024 / 8024
```

Estos son los markers por VM tras el primer run completo:

| VM | Markers | Personas |
|---|---:|---|
| 101 DC01 | 1,683 | system.replication |
| 103 SRV02 | 4,126 | system.backup + tyron + catelyn + stannis |
| 106 WS01 | 1,167 | jon.snow (solo workdays) |
| 107 LNX01 | 1,048 | samwell.tarly + arya.stark |
| 102 DC02 | 0 | *(sin tocar)* |
| 104 DC03 | 0 | *(sin tocar)* |
| 105 SRV03 | 0 | *(sin tocar)* |

Los "0" de las tres últimas filas son una laguna del dataset, y la encontré al revisar mi propio laboratorio.

## El segundo problema: tres DCs silenciosos

Mirando el dataset terminado me di cuenta de algo que un instructor de DFIR pillaría en cinco minutos:

> "Espera: DC02 es el domain controller del dominio hijo `north.sevenkingdoms.local`. En AD real, los DCs de child domains replican con el padre cada 15 minutos por defecto, y cualquier usuario autenticándose contra ese child domain genera tráfico Kerberos en ese DC. Un DC de child domain entero con cero eventos en dos años es forensicamente imposible."

Lo mismo vale para DC03 (el DC del segundo forest `essos.local`) y para SRV03, la Certificate Authority ADCS: los certificados de CA se renuevan en background y como mínimo se ve una publicación de CRL diaria. Un investigador entrenado marcaría como sintético, nada más abrirlo, un dataset donde esos tres servidores están totalmente muertos.

La causa raíz estaba en mi roster de personas y no en un bug. Había construido el set inicial de validación con un representante de cada categoría de rol: un DC raíz, un file server, una workstation, un host Linux. Como validación mecánica es sólida, porque responde a si el orchestrator funciona end-to-end, pero deja la topología del forest GOAD a medio poblar. Los otros tres VMs no se tocaban porque no había ninguna persona definida para tocarlos.

Arreglarlo pedía tres cambios.

El primero: el modelo de persona tenía que soportar targeting multi-VM explícito. El modelo viejo tenía un campo `workstation` por persona humana más un fallback hardcodeado a SRV02. Eso vale para un usuario de workstation, pero no para una persona que "se autentica contra el DC del norte", que no tiene workstation, solo un DC. Añadí un nuevo campo lista, `touches_vms`:

```yaml
- id: brandon.stark
  role: Junior Developer (north)
  touches_vms: [102]             # autentica contra DC02
  schedule: {start: 9, end: 17}
  workdays: [mon, tue, wed, thu, fri]
```

Y cambié `day_planner.py` para iterar `persona.target_vm_set()` (una unión de `workstation` + `linux_host` + `touches_vms`) en lugar de la lógica vieja campo-a-campo.

El segundo: el roster de personas tenía que crecer para cubrir los tres dominios. El set final son 11 humanas (antes 6) más 5 system personas (antes 2), repartidas entre los tres dominios:

| Dominio | DC | Personas nuevas |
|--------|----|-----------------|
| sevenkingdoms.local (root) | 101 | (las 6 existentes) |
| north.sevenkingdoms.local (child) | 102 | brandon.stark, robb.stark |
| essos.local (segundo forest) | 104 | daenerys.targaryen, viserys.targaryen, khal.drogo |

A eso se añaden tres system personas nuevas, para que ningún DC se quede callado:

```yaml
- id: system.replication.north
  target_vm: 102
  always: true

- id: system.replication.essos
  target_vm: 104
  always: true

- id: system.adcs
  target_vm: 105                       # SRV03 CA, CRL nocturna
  always: true
```

El tercero: las nuevas personas también necesitaban eventos narrativos, porque sin ellos sus filas serían ruido plano sin historia detrás. Añadí estos:

| Persona | Evento narrativo |
|---|---|
| viserys.targaryen (board member de essos) | Part-time L/X/V, `active_to: 2025-06-30`. El analista debería poder fijar "cuándo se jubiló viserys" |
| khal.drogo (sales de essos) | `active_from: 2024-06-01`. Contratación a mitad de ventana como la de samwell, pero del lado essos |
| robb.stark y brandon.stark (north) | Horarios tipo sevenkingdoms con vacaciones |

## El tercer problema: personas nocturnas invisibles

Ya que tenía abierto el modelo de personas, arreglé también una limitación que tenía anotada. arya.stark era una junior dev nocturna (22:00–02:00) hasta su promoción el 2025-10-16, y a partir de ahí pasa a turno de día 10:00–19:00. En el primer run completo, su etapa anterior a la promoción tenía cero eventos en el dataset. Los round hours del perfil `workday_normal` eran `[9, 13, 17]` y ninguno cae en la ventana nocturna 22–02, así que el planner, que hacía lo correcto, nunca la seleccionaba.

Forensicamente, arya aparecía como "una usuaria que salió de la nada el 2025-10-16" y no como "una trabajadora nocturna que fue promocionada", con lo que su historia no se sostenía.

El fix es añadir un cuarto round a las 23:xx a cada perfil `workday_*`:

```yaml
workday_normal:
  rounds: 4                          # antes 3
  round_hours: [9, 13, 17, 23]       # añadido round nocturno
```

Con ese round, los rounds de arya anteriores a la promoción caen dentro de su turno nocturno. A las demás personas no les afecta porque no están activas a las 23:xx. El coste es un round extra por workday, ~432 rounds más en todo el run, un incremento de ~30% en el runtime de los workdays.

## El cuarto problema: Linux atascado en fecha falsa tras el restore

El primer run completo acabó con todos los VMs Windows de vuelta a tiempo real, porque `w32tm /resync` funcionó. Pero LNX01 mostraba `2026-04-13 07:46` cuando el UTC real era `23:57`: se había quedado 16 horas por detrás. Lo primero que pensé fue que el restore había fallado.

`timedatectl` dentro del guest enseñó la causa raíz al momento:

```
Local time:            Mon 2026-04-13 07:46:13 UTC
Universal time:        Mon 2026-04-13 07:46:13 UTC
RTC time:              Mon 2026-04-13 23:57:31      ← reloj hardware CORRECTO
System clock synchronized: no
```

El RTC estaba bien. Había marcado tiempo real durante todo el run, porque KVM pasa el reloj del host a través del RTC hardware emulado, se haga lo que se haga con `date -s`. El system clock del kernel Linux, en cambio, seguía en la última fecha falsa que se le había puesto, porque `systemd-timesyncd` todavía no había contactado con su servidor NTP upstream (la red tardó en levantarse, quizás una ventana de firewall, quizás el pool por defecto era inalcanzable).

El fix es una línea: forzar la sincronización del system clock desde el RTC antes de tocar el daemon NTP:

```bash
hwclock --hctosys 2>/dev/null || true
# ... luego arranca systemd-timesyncd / chrony
```

Lo añadí a `LNX_RESTORE_SH` en `clock_control.py`. Es idempotente, no depende de la red y siempre acierta, porque el RTC siempre marca la hora correcta.

## Regeneración del dataset: siete VMs y tres dominios

Con los tres fixes commiteados (modelo touches_vms, round nocturno y restore con hwclock), borré el snapshot antiguo `noisy-ad-2years`, hice rollback de los siete VMs a `pre-noise`, reseteé el checkpoint y lancé el run completo otra vez.

Este es el plan nuevo:

```
days:              730
rounds:            2132          (antes 1683, +27% por el round nocturno)
participants:      21521         (antes 8024, +168% por 7 VMs + 5 personas extra)
VMs touched:       7 / 7
domains covered:   sevenkingdoms + north + essos
```

El runtime total fue de 8h 32m, frente a las 7h 34m del primer run. Los 58 min extra son lo que cuesta cubrir tres VMs más, menos de lo que esperaba, porque el paralelismo escala bien: dentro de cada round todos los VMs tocados corren en worker threads en paralelo, así que añadir VMs no multiplica el wall time linealmente.

## Verificación forense VM por VM

Cuando terminó el segundo run escribí un script, `phase10-verify.py`, que consulta artefactos forenses nativos en cada VM y los compara con lo esperado. No son auto-checks de heartbeat. Mira el Windows Event Log real, la metadata NTFS y un scan de Prefetch, que es lo que haría un investigador el primer día.

Estos son los resultados por VM.

VM 101 DC01-kingslanding (DC raíz sevenkingdoms, `system.replication` + acceso admin de jon.snow):
- 3,333 markers (2,132 system + 1,201 jon.snow)
- Sysmon: 216,188 eventos
- Event 4616 (System time changed): 4,280, la firma del clock travel
- Primer marker: 2024-04-13, último: 2026-04-12

VM 102 DC02-winterfell (DC child north, antes 0 markers):
- 4,243 markers (2,132 system + 929 brandon + 1,182 robb)
- Sysmon: 254,684 eventos
- Firma 4616: 4,277 (antes eran 23, puro baseline de NTP)

VM 103 SRV02-castelblack (la más pesada, 4 humanas + system.backup):
- 4,636 markers
- Sysmon: 268,903
- Checks narrativos, todos exactos:
  - último evento de stannis.baratheon: 2025-09-15 (fecha exacta de su salida)
  - markers de catelyn.stark durante la maternidad, de 2025-04-20 a 2025-10-14: 0
  - último de catelyn pre-maternidad: 2025-04-17
  - primero de catelyn post-maternidad: 2025-10-16

VM 104 DC03-meereen (DC forest essos, antes 0 markers):
- 4,573 markers (2,132 system + 1,313 daenerys + 174 viserys + 954 khal)
- Sysmon: 231,066
- Checks narrativos, exactos:
  - primer evento de khal.drogo: 2024-06-03 (primer lunes tras su hire 2024-06-01 sábado)
  - último evento de viserys.targaryen: 2025-06-30 (fecha exacta de su jubilación)

VM 105 SRV03-braavos (ADCS, antes 0 markers):
- 2,132 markers (igual al total de rounds, exacto, porque system.adcs dispara en cada round)
- Sysmon: 139,098
- Security: 264,086
- 4616: 4,282

VM 106 WS01-highgarden (workstation de jon.snow):
- 1,201 markers, todos jon.snow
- Histograma día-de-semana: Lun 238, Mar 250, Mié 237, Jue 242, Vie 234, Sáb 0, Dom 0 (solo workdays, sin excepción)
- Sysmon: 88,957 | Security: 150,596
- Ficheros Prefetch .pf con LastWrite en la ventana fake: 120 (Win10 tiene Prefetch habilitado, artefacto NTFS natural)

VM 107 LNX01 (samwell + arya):
- 1,403 markers (823 samwell + 580 arya)
- primer evento de samwell: 2024-09-02 (primer lunes tras su hire 2024-09-01 domingo)
- arya markers pre-promoción: 330 (el fix del round nocturno funciona)
- arya markers post-promoción: 250
- horas de arya pre-promoción: `['00', '22', '23']` (solo horas de turno nocturno)
- horas de arya post-promoción: `['10', '11', '12', '13', '14', '16', '17', '18']` (solo horas de turno de día)

Y estas son las diez aserciones narrativas, todas cumplidas, que prueban que la historia aguanta:

1. samwell.tarly contratado 2024-09-01: primer evento 2024-09-02 (primer lunes)
2. khal.drogo contratado 2024-06-01: primer evento 2024-06-03 (primer lunes)
3. viserys.targaryen jubilado 2025-06-30: último evento 2025-06-30 exacto
4. catelyn.stark maternidad 2025-04-20: 0 eventos en la ventana, primer post-evento 2025-10-16
5. stannis.baratheon se fue 2025-09-15: último evento 2025-09-15 exacto
6. arya.stark promocionada 2025-10-16: el turno cambia de 22-00 a 10-18 en esa fecha exacta
7. jon.snow solo workdays: 0 eventos Sáb/Dom en 730 días
8. Los tres DCs (101/102/104) tienen 4k+ de 4616 (firma clock travel)
9. Los tres DCs tienen 2,132 markers de system.replication, igual al total de rounds
10. SRV03 ADCS tiene exactamente 2,132 markers de system.adcs (uno por round, CRL nocturna)

## Cómo queda el dataset ahora

Tras la regeneración, el corpus forense completo vive en siete VMs y abarca de 2024-04-13 a 2026-04-12:

- ~1.3 millones de eventos EVTX backdateados entre Sysmon, Security, PowerShell y System log en los seis VMs Windows
- ~120 ficheros Prefetch `.pf` naturales en WS01 con LastWrite en la ventana fake
- 21,521 ficheros sentinel marker con NTFS CreationTimeUtc en la ventana fake, parseables per-persona
- Cada DC del forest replicando todos los días, sin ningún silencio sospechoso
- Cada evento narrativo (contratación, despido, promoción, maternidad, jubilación) reflejado en el event log con precisión diaria

## El problema del gap y el catchup rolling

Un snapshot estático de 2 años termina en el día X, y el tiempo real sigue avanzando. Si lanzas un ataque dos semanas después, el timeline forense muestra dos semanas de silencio entre el último evento narrativo y el primer evento del ataque. Cuanto más esperas, peor queda: a seis meses, el gap se come cualquier cosa que produzca el ataque.

La solución es un catchup rolling: cuando el tiempo real avanza, se extiende la narrativa hacia delante esos días extra para que el "último día" del dataset sea siempre "ayer". Aquí pesaron dos decisiones de diseño.

La primera es no tocar el snapshot pristine. `noisy-ad-2years` se queda congelado para siempre como la baseline de referencia. Encima vive un segundo snapshot, `noisy-ad-current`, que el catchup reemplaza en cada ejecución. Si `noisy-ad-current` se corrompe, la siguiente pasada del cron lo recrea desde el estado pristine. Y si en algún momento quieres devolver todo el lab al snapshot de 2 años recién hecho, haces rollback a `noisy-ad-2years` y el cron reconstruye `noisy-ad-current` en su próximo tick.

```
clean-ad → pre-noise → noisy-ad-2years → noisy-ad-current
                       ↑ nunca se toca   ↑ actualizado diariamente
```

La segunda es que phase10 se niega a correr con un override parcial. El primer test del script de catchup murió con un bug de parseo de fechas que dejó vacía una de las flags de override. Sin una red de seguridad, phase10 cae de vuelta, sin avisar, al `start_date: 2024-04-13` por defecto: reconstruye el plan completo de 2 años desde cero e itera 8 horas de rounds ya generados, escribiendo por el camino nuevos eventos 4616 de clock-change que contaminan el dataset. Eso llegó a pasar durante unos minutos, hasta que lo maté, y recuperarme me costó un rollback y reconstruir el snapshot. Después de aquello hice que `phase10.py` se niegue explícitamente a correr si `--extend-from` y `--extend-to` no vienen juntos, o si falta `--state-dir` cuando vienen. Un hard-fail así cuesta poco, y fiarse de que los argumentos lleguen bien ya había salido caro.

El script de catchup es un wrapper bash de ~100 líneas que hace esto:

1. Consulta el marker más reciente en SRV02 para averiguar el último día narrado
2. Calcula "ayer UTC" como objetivo
3. Si hay gap, llama a `phase10.py` en modo ephemeral (`--state-dir /tmp/...`) con el rango de fechas exacto
4. Reemplaza el snapshot `noisy-ad-current` con el nuevo estado
5. Loguea todo en `/var/log/lab-catchup.log`

Está programado una vez al día a las 02:00 UTC (04:00 CEST) vía `/etc/cron.d/lab-catchup`. cron usa la hora local del servidor, así que en el fichero la línea es `0 4`. A esa hora el operador no está trabajando y ya ha pasado la medianoche UTC, de modo que "ayer" es un día completo. La mayoría de las ejecuciones generan exactamente 1 día de ruido en unos 90 segundos. Si el cron ha estado caído una semana, la siguiente ejecución genera los 7 días en una sola invocación, idempotente y reanudable, con la misma maquinaria que el run original completo.

En Telegram, el catchup calla cuando todo va bien y solo dispara pings cuando algo falla. Así el inbox de notificaciones se mantiene limpio y cualquier mensaje significa "algo necesita atención ahora". Para comprobar día a día que el cron está vivo:

```bash
tail -20 /var/log/lab-catchup.log
/root/lab/scripts/lab-catchup-status.sh    # resumen del gap, últimas ejecuciones
```

También se puede lanzar a mano, para cuando estás a punto de empezar una sesión de ataque y quieres un gap de cero días:

```bash
ssh root@hetzner
/root/lab/scripts/lab-catchup.sh    # idempotente, ~3s si no hay nada que recuperar
```

Espera a que termine (en silencio si va bien, con un error por Telegram si falla) y luego haz rollback de los VMs a `noisy-ad-current`, para descartar cualquier drift del live state antes de lanzar Kali contra ellos. Los eventos del ataque caen un día después de la última entrada narrativa, y el timeline forense queda continuo, sin gap visible de recolección.

## Lo que queda por hacer

El scaffolding está completo, el dataset está validado y el par de snapshots `noisy-ad-2years` + `noisy-ad-current` está listo para usarse.

Hay que tener presente que esto sigue siendo actividad stub. Cada tupla (persona, round) escribe un único fichero marker y una línea en heartbeat.log. Con eso basta para probar que el scaffolding funciona end-to-end y para generar el ruido de fondo Sysmon/Security que Windows produce por sí solo cuando un proceso corre bajo el nombre de una persona. Lo que todavía no hay es actividad realista a nivel de aplicación: jon.snow no abre documentos Word de verdad, samwell.tarly no hace push de commits git de verdad y no hay historial de Chrome poblándose. Esos hooks quedan para más adelante en la serie. La Parte 8 va de la arquitectura.

Con la infraestructura ya construida, añadir actividad real de persona se reduce a reescribir `lib/activities.py`. El bucle diario, el paralelismo, el checkpoint, el viaje en reloj, el calendario español, el modelo de personas tri-dominio, el workaround de wlms, el restore de hwclock, el soporte de turno nocturno, las alertas Telegram y la verificación forense per-VM están hechos y se pueden reutilizar.

## Postscript: 36 días en producción

El texto de arriba describe el lab tal y como quedó el día que la cadena de snapshots se completó por primera vez. Seis semanas más tarde, el cron de catchup llevaba fallando en silencio cada noche desde su instalación. Dejo aquí lo que salió de ese incidente, para que quien copie este diseño no caiga en las mismas trampas.

Aviso: este postscript nombra piezas que se añadieron al lab después de escribir el texto de arriba y que este artículo no explica. Son `phase10-lateral.py`, el "Step 4b de movimiento lateral" de `lab-catchup.sh`, y `gen-linux-authlog.py`, que genera el `auth.log` SSH sintético del host Linux.

### 1. cron no incluye /usr/sbin en su PATH

`qm` está en `/usr/sbin/qm` y cron arranca los jobs con `PATH=/usr/bin:/bin`, así que cada `qm guest exec` devolvía `command not found` (exit 127). La función original de consulta de marker no logueaba el output crudo del comando. Solo mandaba un ping genérico de Telegram, *"could not read last narrative day from VM 103"*, que suena informativo pero no dice nada sobre qué falló.

Ese ping disparaba al mismo minuto exacto cada noche. Por eso, cuando por fin me senté a investigar, supuse un problema de hora del día dentro de `qm guest exec` y moví el cron de `0 3 * * *` a `0 4 * * *` como "mitigación". No arregló nada. La nueva programación siguió fallando en silencio seis días más, hasta que añadí logging del output crudo y vi `qm: command not found`.

El fix va en dos sitios, como defensa en profundidad:

```bash
# Cabecera de lab-catchup.sh, después de `set -u`
export PATH=/usr/sbin:/usr/bin:/sbin:/bin

# /etc/cron.d/lab-catchup
PATH=/usr/sbin:/usr/bin:/sbin:/bin
0 4 * * * root /root/lab/scripts/lab-catchup.sh
```

La función de consulta de marker ahora loguea el output crudo de `qm` en cada intento fallido, así que un fallo futuro se diagnostica en menos de cinco segundos de `tail /var/log/lab-catchup.log`. Ese cambio vale más que toda la lógica de retry.

### 2. phase10 deja markers huérfanos del día `end+1`

Tras cada catchup exitoso del rango `[start..end]`, las VMs con rol de system (101, 102, 103, 104, 105) acaban con un `day_<end+1>_round_3_system.X.marker` cada una. La actividad pertenece al día N (tick de replicación, backup nocturno, CRL de ADCS), pero el marker se nombra con `N+1` porque representa el evento que ha cruzado el cambio de día.

El problema es que la función de consulta de marker ordena por CreationTimeUtc y devuelve el más nuevo. Con un marker `2026-05-20` presente tras un catchup que apuntaba a `2026-05-19`, la corrida de la noche siguiente calcula `gap = 0` y sale sin hacer nada. El día 2026-05-20 no se genera nunca como día completo: solo existe su tick "system" del round 3, y los rounds 1 y 2, los de usuarios, se pierden para siempre.

Hasta que phase10 se parchee para renombrar los markers, o `lab-catchup.sh` los purgue en un paso post-run, el fix es manual: borrar los cinco markers huérfanos en las VMs 101-105 y volver a tomar `noisy-ad-current`. Ahora forma parte del playbook operativo del catchup.

### 3. `w32tm /resync` es un no-op silencioso con fuente `LOCL`

El diseño de clock-travel obliga a que todas las VMs Windows usen `LOCL` (Local CMOS Clock) como fuente NTP, porque no puedes apuntarlas a un servidor de tiempo externo cuando phase10 va a arrastrarlas años enteros hacia atrás. Cinco de las seis VMs Windows derivan unos 30 segundos por hora respecto al tiempo real. DC03 deriva unos 2 minutos por hora (probablemente por una diferencia en la config de `kvm-clock` / `hpet`, sin investigar aún).

`w32tm /resync /rediscover` devuelve éxito pero no mueve el reloj cuando la fuente configurada es ese mismo reloj derivado. Tras 4 minutos de drift, DC03 seguía 4 minutos por detrás del host después del resync, sin ningún error.

El fix es usar `Set-Date` directamente cuando necesites forzar el reloj de pared.

```powershell
Set-Date -Date ([datetime]::SpecifyKind(
    [datetime]::ParseExact('2026-05-20 14:51:28','yyyy-MM-dd HH:mm:ss',$null),
    'Utc').ToLocalTime())
```

Ahora se ejecuta en las seis VMs Windows como paso post-catchup. Importa porque el snapshot congela el drift que haya en el momento del `qm snapshot`: cada rollback futuro desde `noisy-ad-current` arranca las VMs con ese drift, y si son 4 minutos estás al borde de la tolerancia de 5 minutos de Kerberos. En cuanto el reloj deriva un poco más, llegan los fallos.

### 4. `gen-linux-authlog.py` necesitaba un modo incremental

El `gen-linux-authlog.py` original era one-shot: generaba de una vez los 2 años completos de `auth.log` SSH sintético al construir el lab y no se invocaba nunca más. El catchup diario no lo extendía, así que la narrativa Linux iba por detrás de la de Windows todo el tiempo real transcurrido desde aquella generación inicial.

Lo refactoricé para soportar `--from DATE --to DATE`, que solo hace append a `/var/log/auth.log` (sin truncar y sin manejar la rotación, que es como se comporta el syslog real). Está conectado a `lab-catchup.sh` como Step 4c, entre el Step 4b de movimiento lateral y el Step 5 de snapshots.

Hay una cosa que esto no arregla. El logrotate por defecto de Ubuntu rota `auth.log` semanalmente con `rotate 4`, y las entradas sintéticas de 2025 y principios de 2026 que escribió la generación original se han ido rotando mientras el lab seguía corriendo en tiempo real. Las de 2024 sobreviven en `auth.log.2` (el archivo más antiguo) y el hueco del día del incidente se rellenó, pero la ventana de 2025 en los logs Linux se ha perdido para siempre. En un build nuevo no pasa. En este lab es un hueco asumido en el dataset.

### Lo que sirve fuera de este lab

- Establece siempre PATH explícitamente en los scripts invocados desde cron, sin fiarte del entorno.
- Cuando un pipeline falla, loguea el output crudo del comando y no una cadena de error sintetizada. Un grep que no machea nada seguido de "couldn't parse output" oculta lo que pasó, y te tiene una semana persiguiendo la causa raíz equivocada.
- En un lab con clock-travel no puedes usar NTP externo. `LOCL` es la única fuente, y `w32tm /resync` es no-op cuando `LOCL` es la fuente. Usa `Set-Date` directamente cuando necesites mover el reloj de pared.
- Cualquier cosa que se ejecute una sola vez al construir el lab necesita un "modo catchup" incremental si produce artefactos durables que deben seguir acumulándose. Es la misma lógica que motivó `phase10-lateral.py --resume`.
- Un off-by-one de un día en la generación de markers acaba en un hueco permanente de un día por cada día si el cron entonces hace no-op. Con idempotencia basada en markers, un bug así pasa desapercibido hasta que lees los ficheros marker a mano.

---

*Siguiente: [Parte 9: Recolectando la Evidencia: Pipeline de Imagen Forense]({% post_url es/2026-04-15-ad-dfir-lab-part9-forensic-imaging %})*

*Anterior: [Parte 7.5: Mantener vivos los Siete Reinos: Licencias Eval y Longevidad del Laboratorio]({% post_url es/2026-04-13-ad-dfir-lab-part7-5-licenses %})*
