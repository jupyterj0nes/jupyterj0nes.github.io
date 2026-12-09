---
layout: post
title: "Winlogbeat: Artefactos forenses de movimiento lateral en formato JSON"
date: 2026-04-07 12:00:00 +0100
category: artifacts
section: lateral-feeds
order: 20
lang: es
ref: artifact-winlogbeat
tags: [winlogbeat, lateral-movement, dfir, masstin, siem, elastic, json]
description: "Cómo aprovechar los logs de Winlogbeat en formato JSON para detectar movimiento lateral, y cómo masstin parsea estos artefactos."
comments: true
---

## Logs reenviados al SIEM en lugar del EVTX nativo

En una empresa los artefactos forenses no siempre están en su formato nativo. Los Windows Event Logs se reenvían a los SIEM con agentes como Winlogbeat, que los transforman a JSON. Para un analista forense, saber parsear esos formatos importa tanto como conocer los Event IDs nativos: de poco sirve saber que el 4624 indica un logon si no puedes sacarlo de un JSON de Winlogbeat cuando los EVTX originales ya no están.

[Masstin](/es/tools/masstin-lateral-movement-rust/) admite el JSON de Winlogbeat como fuente de entrada, de modo que los logs reenviados entran en la misma timeline de movimiento lateral.

---

## Qué es Winlogbeat

Winlogbeat es un agente ligero de Elastic que reenvía Windows Event Logs a Elasticsearch, Logstash u otros destinos. Convierte cada evento EVTX en un documento JSON estructurado. Mantiene todos los campos del evento original, pero los reorganiza en la jerarquía de campos del Elastic Common Schema (ECS).

---

## Estructura del JSON de Winlogbeat

Un evento 4624 de Security.evtx en formato Winlogbeat tiene esta estructura:

```json
{
  "@timestamp": "2026-04-07T14:23:01.000Z",
  "event": {
    "code": "4624",
    "provider": "Microsoft-Windows-Security-Auditing",
    "action": "logged-in"
  },
  "winlog": {
    "event_id": 4624,
    "channel": "Security",
    "computer_name": "SERVER01.domain.com",
    "event_data": {
      "TargetUserName": "admin",
      "TargetDomainName": "DOMAIN",
      "LogonType": "3",
      "IpAddress": "10.0.1.50",
      "IpPort": "52341",
      "LogonProcessName": "NtLmSsp",
      "AuthenticationPackageName": "NTLM",
      "WorkstationName": "WKS01"
    }
  },
  "host": {
    "name": "SERVER01"
  },
  "source": {
    "ip": "10.0.1.50",
    "port": 52341
  },
  "user": {
    "name": "admin",
    "domain": "DOMAIN"
  }
}
```

---

## Campos que importan para movimiento lateral

| Campo Winlogbeat | Campo EVTX original | Uso forense |
|-----------------|---------------------|------------|
| `winlog.event_id` | Event ID | Identificar el tipo de evento |
| `winlog.event_data.TargetUserName` | TargetUserName | Cuenta autenticada |
| `winlog.event_data.LogonType` | LogonType | Tipo 3 (red), tipo 10 (RDP) |
| `winlog.event_data.IpAddress` | IpAddress | IP de origen |
| `winlog.computer_name` | Computer | Máquina destino |
| `winlog.event_data.AuthenticationPackageName` | AuthenticationPackageName | NTLM vs Kerberos |
| `winlog.event_data.WorkstationName` | WorkstationName | Nombre de máquina origen (NTLM) |
| `@timestamp` | TimeCreated | Timestamp del evento |

---

## Cómo masstin parsea Winlogbeat

Masstin reconoce por su cuenta los archivos JSON de Winlogbeat y extrae los campos que hacen falta para movimiento lateral. El JSON puede venir en dos variantes:

1. NDJSON (Newline Delimited JSON): un documento JSON por línea, lo habitual en las exportaciones de Elasticsearch.
2. JSON array: un array de documentos, menos común pero soportado.

```bash
masstin -a parse -d /ruta/con/winlogbeat/ -o timeline.csv
```

El nombre de los ficheros da igual. Masstin recorre la carpeta, abre los que terminan en `.json`, `.ndjson` o `.jsonl` y mira su contenido: si dentro hay eventos de Windows con los campos de Winlogbeat (`winlog.event_id`, `winlog.channel`, `winlog.event_data.*`), los lee.

Masstin mapea los campos ECS/Winlogbeat a su formato normalizado interno, así que los eventos de Winlogbeat salen en la timeline con la misma estructura que los parseados directamente desde EVTX.

> Cuando no tienes acceso a los EVTX originales (rotados, eliminados o inaccesibles), los datos que Winlogbeat reenvió a Elasticsearch pueden ser tu única fuente de eventos. Masstin trabaja con ellos directamente.

---

## Escenarios comunes con Winlogbeat

| Escenario | Qué hacer |
|-----------|----------|
| EVTX originales disponibles | Parsearlos directamente con masstin, que es más eficiente |
| Solo datos en Elasticsearch | Exportar como NDJSON y parsear con masstin |
| EVTX parcialmente rotados | Combinar los EVTX disponibles con el export de Winlogbeat para cubrir los huecos |
| Investigación retroactiva | Los datos de Winlogbeat en el SIEM pueden cubrir meses de retención |

Este artículo no cubre cómo sacar los documentos de Elasticsearch: eso se hace con las herramientas de exportación del propio Elastic. Lo que masstin necesita del resultado es un fichero con un documento JSON por línea (NDJSON) en el que cada documento conserve su bloque `winlog`.

---

## EVTX nativo frente a Winlogbeat

| Fuente | Formato | Qué aporta | Limitaciones |
|--------|---------|-----------|-------------|
| EVTX nativo | Binario (.evtx) | Datos completos, todos los campos | Requiere tener los ficheros `.evtx` (de la máquina, de un triage o de una imagen); la rotación de logs borra los eventos antiguos |
| Winlogbeat | JSON (NDJSON) | Retención extendida en SIEM | Puede faltar contexto si no se reenvían todos los campos |

En una investigación es raro tener los EVTX originales de todas las máquinas, y los logs que reenvió Winlogbeat cubren parte de lo que de otro modo serían puntos ciegos. Por eso [masstin](/es/tools/masstin-lateral-movement-rust/) acepta las exportaciones JSON de Winlogbeat y las une en la misma timeline de movimiento lateral que los EVTX nativos.
