---
layout: post
title: "Persistence Boromir: Nadie persiste sin ser detectado"
date: 2026-04-06 06:00:00 +0100
category: tools
section: legacy
order: 20
lang: es
ref: tool-boromir
tags: [boromir, persistencia, windows, registry, forensics, herramientas]
description: "Persistence Boromir detecta y cataloga 24 mecanismos de persistencia en Windows comprometidos, generando una timeline cronológica de todos los artefactos encontrados."
comments: true
---

## De dónde viene el nombre

El nombre juega con la frase de Boromir: "One does not simply persist without being detected". Boromir no pudo resistir la tentación del Anillo Único y el malware tampoco resiste la de dejar persistencia en el equipo. Boromir acabó enseñando sus intenciones, y la herramienta enseña todas las formas en que algo persiste en un sistema Windows.

## Qué es Persistence Boromir

Persistence Boromir es una herramienta forense en Python creada por Alejandro Gamboa ([AI3xGP](https://github.com/AI3xGP/Persistence_Boromir)), con contribuciones de [@skyg4mb](https://github.com/skyg4mb) y [@jupyterj0nes](https://github.com/jupyterj0nes). Detecta y cataloga 24 mecanismos de persistencia distintos en sistemas Windows comprometidos, y con ellos genera una timeline que le deja al analista centrarse en la "zona roja" del incidente.

- Repositorio original: [github.com/AI3xGP/Persistence_Boromir](https://github.com/AI3xGP/Persistence_Boromir)
- Mi fork: [github.com/jupyterj0nes/Persistence_Boromir](https://github.com/jupyterj0nes/Persistence_Boromir)
- Lenguaje: Python
- Autor: Alejandro Gamboa (AI3xGP)
- Mi papel: contribuidor

## Por qué importa la persistencia

En una respuesta ante incidentes hay una pregunta que sale siempre en las primeras fases:

> *"¿Cómo se mantiene el atacante en el sistema?"*

Si no identificas todos los mecanismos de persistencia, el atacante volverá después de que "limpies" el sistema. Las claves Run del registro son solo una parte: hay 24 técnicas documentadas, y muchas las conocen poco incluso analistas con experiencia.

## Los 24 mecanismos de persistencia

La columna «Técnica MITRE» usa los códigos de MITRE ATT&CK, un catálogo público de técnicas de ataque. Cada técnica tiene un código (por ejemplo, T1547.001) con el que puedes buscarla y leer cómo funciona.

### Registro de Windows

| Mecanismo | Técnica MITRE | Descripción |
|-----------|--------------|-------------|
| Run / RunOnce | T1547.001 | Ejecución al inicio de sesión |
| Image File Execution Options | T1546.012 | Hijacking de ejecución de procesos |
| AppPaths | T1546 | Redirección de rutas de aplicación |
| Shell Extensions | T1546.015 | Extensiones de shell COM |
| Winlogon | T1547.004 | Hooks en el proceso de logon |
| AppInit_DLLs | T1546.010 | DLLs cargadas en cada proceso |

### Ejecución y servicios

| Mecanismo | Técnica MITRE | Descripción |
|-----------|--------------|-------------|
| Servicios de Windows | T1543.003 | Servicios maliciosos |
| Tareas programadas | T1053.005 | Scheduled tasks |
| Startup Folders | T1547.001 | Carpetas de inicio |

### Hijacking y técnicas avanzadas

| Mecanismo | Técnica MITRE | Descripción |
|-----------|--------------|-------------|
| DLL Search Order Hijacking | T1574.001 | Explotación del orden de búsqueda de DLLs |
| COM Object Hijacking | T1546.015 | Secuestro de objetos COM |
| WerFaultHangs | Sin código | Abuso del manejador de errores de Windows |
| Logon Scripts | T1037.001 | Scripts ejecutados al iniciar sesión |

Estas tablas recogen 13 de las 24 técnicas. La lista completa está en el repositorio de la herramienta.

## Cómo funciona

Este artículo presenta la herramienta y se queda ahí. Para instalarla y ver sus requisitos y opciones, ve al README del repositorio.

Boromir recorre el sistema (o una imagen forense montada) buscando todos los mecanismos de persistencia que conoce. Una imagen forense montada es la copia de un disco abierta como si fuera una unidad más, de modo que sus ficheros se ven como carpetas normales:

```bash
python boromir.py --target /evidence/mounted_image/ --output results.csv --timezone "Europe/Madrid"
```

### El CSV de salida

Cada fila del CSV lleva estos campos:

| Campo | Descripción |
|-------|-------------|
| Timestamp | Cuándo se creó/modificó la persistencia |
| Mechanism | Qué tipo de persistencia es |
| Path | Dónde se encuentra (clave de registro, ruta de archivo, etc.) |
| Value | Qué ejecuta |
| Details | Información adicional |

### La "zona roja"

Con los resultados ordenados por fecha se ve la **zona roja**: el periodo en el que el atacante dejó sus mecanismos de persistencia. De ahí sale cuándo ocurrió la infección y qué se instaló como persistencia, y esas fechas sirven para correlacionar con otros artefactos (logs, prefetch, etc.).

## Cuándo usar Boromir

| Momento | Para qué |
|---|---|
| Triage inicial | Saber si hay persistencia maliciosa en esta máquina |
| Después de la limpieza | Comprobar que se han eliminado todos los mecanismos de persistencia |
| Hunting | Buscar persistencia de forma proactiva en la infraestructura |
| Formación | Entender los 24 mecanismos de persistencia de Windows |

## Próximos posts

- Análisis detallado de cada mecanismo de persistencia
- Guía de ejecución paso a paso
- Interpretación de resultados y detección de falsos positivos
- Integración con KAPE y otras herramientas de triage
- Caso práctico: detectando persistencia en un incidente real
