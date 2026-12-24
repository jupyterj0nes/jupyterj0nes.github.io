---
layout: post
title: "Windows Prefetch: Qué revela y cómo analizarlo"
date: 2026-04-06 10:00:00 +0100
category: artifacts
section: execution
order: 10
lang: es
ref: windows-prefetch
tags: [windows, prefetch, ejecucion, artefactos]
description: "Cómo interpretar las últimas horas de un PF, el contador, el volumen y los ficheros que aparecen en la carga."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

La prueba del lector de CAAREA tiene un PF con siete ejecuciones y solo dos horas disponibles. Es una buena forma de ver qué se pierde al contar filas en el CSV.

## Dos horas para siete ejecuciones

Con Prefetch activo busco los `.pf` en `C:\Windows\Prefetch`. Proceso la carpeta con `caarea -d Prefetch -o pf.csv`. El lector genera una fila por hora conservada. En su [prueba de regresión](https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/prefetch.rs#L240-L260), el primer registro del fichero de prueba contiene estos datos.

~~~text
timestamp      2024-03-18T12:52:11.000000Z
artifact       prefetch
processname    \VOLUME{guid}\TEMP\CAAREA-TEST.EXE
commandline    Prefetch run 2 of 2 recorded (run count 7)…
~~~

El texto en `commandline` lo construye el lector. Los argumentos originales, la cuenta y el padre hay que buscarlos en [Sysmon](/es/artifacts/windows-sysmon-execution/) o 4688.

## Formato del archivo

```
<NOMBRE_EJECUTABLE>-<HASH>.pf
```

Por ejemplo:
```
CMD.EXE-4A81B364.pf
POWERSHELL.EXE-022A1004.pf
```

El hash se calcula basándose en la ruta del archivo y, en algunos casos, los argumentos de línea de comandos.

## ¿Qué podemos extraer?

| Campo | Valor forense |
|-------|--------------|
| Nombre del ejecutable | Qué se ejecutó |
| Contador de ejecuciones | Cuántas veces |
| Última ejecución | Cuándo (hasta 8 fechas desde Windows 8; una sola en Windows 7 y anteriores) |
| Archivos/dirs referenciados | Qué tocó |
| Información del volumen | Desde dónde se ejecutó |

## Análisis con PECmd

**PECmd** de Eric Zimmerman es la herramienta de referencia para parsear archivos Prefetch. Es gratuita y forma parte del conjunto de herramientas que Eric Zimmerman publica en su web.

Los ejemplos apuntan al `C:\Windows\Prefetch` de un sistema en vivo. Si trabajas con una imagen forense o un triage, pon en su lugar la ruta de la carpeta `Prefetch` que hayas extraído: PECmd lee los `.pf` de cualquier carpeta.

```bash
PECmd.exe -f "C:\Windows\Prefetch\CMD.EXE-4A81B364.pf"
```

O procesar todo el directorio Prefetch:

```bash
PECmd.exe -d "C:\Windows\Prefetch" --csv "C:\output" --csvf prefetch_results.csv
```

## Preguntas clave de investigación

- **¿Se ejecutó una herramienta específica?** Busca su archivo `.pf`.
- **¿Cuándo se ejecutó por última vez?** Revisa los últimos 8 timestamps de ejecución.
- **¿A qué ficheros accedió?** La lista de archivos referenciados puede revelar movimiento lateral, staging de datos o rutas de exfiltración.
- **¿Se ejecutó desde un USB?** Los números de serie del volumen en los datos Prefetch pueden indicar medios extraíbles.

## Cobertura

Comprueba la configuración de Prefetch en el equipo. Puede estar desactivado, especialmente en servidores. La rotación también puede eliminar ficheros antiguos. Si falta un PF, compara con el diario USN y los registros de creación de proceso.

## Referencia rápida

- **Ubicación:** `C:\Windows\Prefetch\`
- **Herramientas:** PECmd, WinPrefetchView, Autopsy
- **Clave de registro para verificar estado:** `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Memory Management\PrefetchParameters`
  - `EnablePrefetcher = 3` → Habilitado para aplicaciones y arranque

**Referencias** · [libyal · libscca](https://github.com/libyal/libscca)
