---
layout: post
title: "ShimCache (AppCompatCache): qué prueba una fila y qué no"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 20
lang: es
ref: windows-shimcache-appcompatcache
tags: [windows, shimcache, ejecucion, artefactos]
description: "Página de referencia de ShimCache / AppCompatCache: dónde se guarda, qué contiene cada entrada, por qué en Windows 10 una fila no prueba ejecución y cómo leer el orden de las entradas."
comments: true
---

ShimCache es la caché de compatibilidad de aplicaciones de Windows. El sistema comprueba si un fichero necesita una corrección de compatibilidad (un shim) y guarda el resultado en una lista. La pregunta que responde es: **¿estuvo este fichero, en esta ruta, presente en el equipo y lo vio Windows?** En versiones antiguas dice además si se ejecutó.

## Dónde está

Es un único valor binario del hive SYSTEM (`C:\Windows\System32\config\SYSTEM`):

| Windows | Clave | Valor |
|---------|-------|-------|
| Vista y posteriores | `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\AppCompatCache` | `AppCompatCache` |
| XP | `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\AppCompatibility` | `AppCompatCache` |

En un hive offline no existe `CurrentControlSet`. El conjunto activo es `ControlSet001` o `ControlSet002`; la clave `Select` indica cuál.

Mientras el sistema está encendido, la lista vive en memoria del kernel. Windows la escribe en el registro **al apagar o reiniciar**. Por eso el hive en disco contiene la lista tal como estaba en el último apagado limpio. Las entradas añadidas desde el último arranque no aparecen en la imagen de disco de un equipo que se apagó de golpe.

El formato del valor cambia con la versión de Windows (XP, Vista / 2008, 7 / 2008 R2, 8.0, 8.1 / 2012 R2, 10 / 11). La referencia pública es el documento de Mandiant "Leveraging the Application Compatibility Cache in Forensic Investigations" (Andrew Davis).

## Qué registra

| Campo | Significado |
|-------|-------------|
| Ruta | Ruta completa del fichero, tal como la escribió Windows (`C:\...`, `\??\C:\...`, `SYSVOL\...`) |
| Última modificación | La **fecha de última modificación del fichero** en disco (`$STANDARD_INFORMATION`), en UTC. No es la hora de ejecución |
| Posición | Lugar en la lista. La posición 0 es la entrada añadida o actualizada más recientemente |
| Flag de ejecución | Solo de Vista a 8.1: un flag que dice si el fichero se ejecutó. Windows 10 y posteriores no lo guardan |

La lista admite hasta 1.024 entradas en Windows 7 y posteriores (96 en XP). Cuando se llena, salen las más antiguas.

En ShimCache **no hay hora de ejecución**. La única fecha de una entrada es del fichero, no del evento.

## Qué puedes afirmar y qué no

Puedes afirmar:

- El fichero existió en esa ruta en ese equipo. Sigue siendo cierto aunque ya se haya borrado.
- La fecha de modificación que tenía el fichero cuando se creó la entrada. Compárala con la `$MFT`: una diferencia apunta a un fichero sustituido o con timestomping posterior.
- De Vista a 8.1, con el flag activo: el fichero se ejecutó.
- El orden relativo. Una entrada en la posición 40 se añadió o actualizó antes que la de la posición 10.

No puedes afirmar:

- **En Windows 10 y posteriores, que el fichero se ejecutó.** Windows añade una entrada cuando evalúa la compatibilidad del fichero. Eso ocurre al ejecutarlo y también en otros casos, por ejemplo cuando Explorer muestra la carpeta que contiene el ejecutable. Una fila prueba presencia, no ejecución.
- Cuándo se ejecutó. Para la hora usa otro artefacto (Prefetch, BAM, evento 4688).
- Quién lo ejecutó. La caché es del equipo, no de un usuario.

Qué le afecta:

- Un cuelgue o un apagado forzado pierde las entradas añadidas desde el último arranque.
- Un fichero renombrado o movido genera una entrada nueva con la ruta nueva; la antigua se queda.
- El timestomping cambia la fecha de modificación que mostrarán las entradas posteriores.

Para aprovechar el orden, busca una entrada cuya hora conozcas por otra fuente. Las entradas con posición menor se añadieron después; las de posición mayor, antes.

## Ejemplo comentado

Dos filas tal como las escribe caarea, de un equipo Windows 10 y de uno Windows 7:

```csv
"2026-10-30T11:02:17.000000Z","WS01","registry:shimcache",0,"live","N/A","","C:\Users\alice\AppData\Local\Temp\update.exe","","SYSTEM","",0,"Position: 3, Executed: Unknown/NotRecorded","Windows/System32/config/SYSTEM",,,,,
"2009-07-14T01:14:18.570000Z","WS02","registry:shimcache",0,"live","N/A","","\??\C:\Windows\system32\DrvInst.exe","","SYSTEM","",0,"Position: 278, Executed: True","Windows/System32/config/SYSTEM",,,,,
```

Cómo leerlas:

- Primera fila. `update.exe` estuvo en la carpeta Temp de alice en WS01. El timestamp `2026-10-30T11:02:17` es la fecha de modificación del fichero. **La fila cae en ese punto del timeline, no en el momento de la ejecución.** `Executed: Unknown/NotRecorded` indica que el formato de Windows 10 no tiene flag. La posición 3 dice que está entre las entradas más recientes antes del último apagado.
- Segunda fila. Formato de Windows 7. `Executed: True` indica que el flag está activo: el fichero se ejecutó. La hora sigue siendo la de modificación de `DrvInst.exe`.
- `subject_username` es siempre `SYSTEM` y `target_username` es `N/A`: el artefacto no conoce al usuario.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) abre el hive SYSTEM, aplica sus transaction logs (`.LOG1`, `.LOG2`), localiza el control set actual y decodifica el valor `AppCompatCache` de la clave `AppCompatCache`. Escribe una fila por entrada con `artifact` = `registry:shimcache`. La posición y el flag van en `commandline`. Las entradas sin fecha de modificación no se escriben.

```bash
caarea -d <carpeta> -o timeline.csv
```

Cuando quieras el orden de inserción, ordena las filas de ShimCache por el número de `Position`, no por `timestamp`.

## Referencia rápida

| Dato | Valor |
|------|-------|
| Hive | `C:\Windows\System32\config\SYSTEM` |
| Clave | `ControlSet00N\Control\Session Manager\AppCompatCache`, valor `AppCompatCache` |
| Timestamp | Última modificación del fichero, UTC |
| Prueba ejecución | De Vista a 8.1 con el flag: sí. Windows 10 y posteriores: no |
| Orden | Posición 0 = la más reciente |
| Se escribe en disco | Al apagar o reiniciar |
| Capacidad | 1.024 entradas (Windows 7 y posteriores), 96 (XP) |
| Usuario | No se registra |
| `artifact` en caarea | `registry:shimcache` |
