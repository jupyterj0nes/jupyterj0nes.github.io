---
layout: post
title: "Neo4j y Cypher: Visualización de movimiento lateral con masstin"
date: 2026-04-07 05:00:00 +0100
category: tools
section: masstin-graph
order: 10
lang: es
ref: tool-masstin-neo4j
tags: [masstin, neo4j, cypher, grafos, lateral-movement, visualization, herramientas]
description: "Guía completa de visualización de movimiento lateral en Neo4j con masstin: queries Cypher para filtrado temporal, cuentas de servicio, usuarios específicos y detección de pivots."
comments: true
image: /assets/images/social/masstin.png
---

## Por qué visualizar en grafos

Con 50 máquinas y miles de logons, un CSV se queda corto para encontrar por dónde se movió el atacante. Lo que hace falta ver son las relaciones: qué máquina se conectó a cuál, con qué usuario y cuándo.

Neo4j convierte la timeline de [masstin](/es/tools/masstin-lateral-movement-rust/) en un grafo interactivo en el que cada máquina es un nodo y cada conexión lateral es una arista. Así se ven patrones que en una tabla no se distinguen.

---

## Transformaciones de datos

Esta regla solo importa cuando escribas queries. Si todavía no has cargado nada, puedes ir a la sección «Instalación de Neo4j» y volver aquí después.

Masstin conserva los valores originales de la evidencia hasta donde puede. Los nombres de nodos (hostnames, IPs) se guardan tal cual, solo pasados a mayúsculas para que `srv-file01` y `SRV-FILE01` sean el mismo nodo. Los puntos y los guiones no se tocan: `10.10.1.50` se mantiene como `10.10.1.50`.

La única transformación se aplica a los **tipos de relación** (la etiqueta del edge, que representa la cuenta de usuario). La impone el lenguaje Cypher, donde los tipos de relación tienen que ser identificadores válidos y no pueden contener puntos ni guiones, ni empezar por un número:

| Qué | Transformación | Ejemplo |
|-----|----------------|---------|
| Tipo de relación (usuario) | Puntos, guiones, espacios → `_`, MAYÚSCULAS, eliminar `@dominio` | `j.garcia@ACME.LOCAL` → `J_GARCIA` |
| Nombres de nodo (hostnames, IPs) | Solo a MAYÚSCULAS | `srv-file01` → `SRV-FILE01` |
| Propiedades (src_ip, etc.) | Sin transformación, se guarda el valor original | `10.10.1.50` se mantiene `10.10.1.50` |
| Usuarios en propiedades | Solo se elimina el sufijo `@dominio` | `j.garcia@ACME.LOCAL` → `j.garcia` |

Al escribir queries, usa los valores originales para nombres de nodos y propiedades, y la forma normalizada solo para los tipos de relación.

---

## Qué consigue el filtrado temporal

De todo lo que da la visualización con masstin y Neo4j, esto es lo que más valor tiene.

Masstin agrupa las conexiones por máquina origen, máquina destino, usuario y tipo de logon, y guarda la fecha más antigua de cada grupo. La consecuencia es que, al filtrar por un rango temporal, quedan fuera todas las conexiones que ya existían antes de ese periodo.

En una respuesta ante incidentes la red está llena de movimiento lateral legítimo: cuentas de servicio, administradores haciendo su trabajo, usuarios que acceden a recursos compartidos. Todo ese ruido lleva meses ahí. Las conexiones del atacante, en cambio, son nuevas.

Si filtras por el periodo en el que sospechas que empezó el ataque, el ruido histórico desaparece y quedan solo las conexiones que se vieron por primera vez en esa ventana. En unos segundos pasas de un grafo ilegible a un mapa claro del movimiento del atacante.

---

## Instalación de Neo4j

| Plataforma | Instalación |
|------------|-------------|
| Windows | Descarga desde [neo4j.com/download](https://neo4j.com/download/). Instala Neo4j Desktop, crea una base de datos e iníciala. Accede al browser en `http://localhost:7474` |
| Linux | `sudo apt install neo4j` o descarga desde [neo4j.com/download](https://neo4j.com/download/). Inicia con `sudo systemctl start neo4j`. Accede en `http://localhost:7474` |
| macOS | `brew install neo4j` o descarga desde [neo4j.com/download](https://neo4j.com/download/). Inicia con `neo4j start`. Accede en `http://localhost:7474` |
| Docker | `docker run -p 7474:7474 -p 7687:7687 -e NEO4J_AUTH=neo4j/password neo4j` |

En Neo4j Desktop, al crear la base de datos se te pide una contraseña para el usuario `neo4j`. Apúntala: es la que masstin te pedirá al cargar. La base de datos tiene que estar arrancada antes de cargar nada.

Las queries de este artículo se escriben en el Neo4j Browser, la página que se abre en `http://localhost:7474`: se pegan en la caja de consultas de arriba y se ejecutan.

Carga los datos con:

```bash
masstin -a load-neo4j -f timeline.csv --database localhost:7687 --user neo4j
```

Sobre este comando hay que saber dos cosas:

- La contraseña no va en el comando. Masstin la pide por consola al conectar. Para un script, déjala antes en la variable de entorno `NEO4J_PASSWORD` y no la preguntará.
- `--database` acepta las dos formas: `localhost:7687` o la dirección completa `bolt://localhost:7687`. Si no pones esquema, masstin añade `bolt://`.

### Dos modos de carga: agrupado vs sin agrupar

El cargador tiene dos modos, y cada uno sirve para una cosa distinta.

**Agrupado (por defecto)** produce una arista por cada combinación única `(destino, usuario, logon_type)`, con una propiedad `count` que indica cuántos eventos se colapsaron y `time` con la fecha del primer evento. Da la foto global: quién habla con quién, con qué frecuencia y con qué tipo de logon. Es el que conviene para entender la topología de la red, mapear fronteras de confianza y presentar hallazgos.

**Sin agrupar (`--ungrouped`)** produce una arista por cada fila del CSV y conserva el timestamp real de cada evento. Es el modo para el hunting de caminos temporales, que consiste en encontrar rutas de atacante cronológicamente coherentes, en las que cada salto ocurrió después del anterior. Acótalo siempre con `--start-time` / `--end-time`: un timeline completo de 250k filas cargado sin agrupar da un grafo inutilizable.

| Modo | Caso de uso | Aristas |
|------|-------------|---------|
| Agrupado (defecto) | Vista global, topología, presentaciones | ~100-200 |
| `--ungrouped` + ventana temporal | Hunting de caminos temporales, timeline del incidente | 1 por evento |

### Flags del cargador

| Flag | Qué hace |
|------|----------|
| `--ungrouped` | Una arista por fila del CSV. Preserva timestamps reales para queries de caminos temporales. |
| `--start-time "YYYY-MM-DD HH:MM:SS"` | Descarta filas anteriores a este momento. |
| `--end-time "YYYY-MM-DD HH:MM:SS"` | Descarta filas posteriores a este momento. |

```bash
# Vista global (defecto) — quién habla con quién
masstin -a load-neo4j -f timeline.csv --database localhost:7687 --user neo4j

# Hunting temporal — cada evento en una ventana de 30 minutos
masstin -a load-neo4j -f timeline.csv --database localhost:7687 --user neo4j \
        --ungrouped --start-time "2026-03-15 14:00:00" --end-time "2026-03-15 14:30:00"
```

### Unificación de IP y nombre de host

Un mismo equipo físico aparece con frecuencia en distintos eventos unas veces como IP y otras como hostname. Masstin construye por dentro un mapa de frecuencias y resuelve ambos a un único nodo del grafo sin que tengas que pedirlo. Los eventos `4778` (Sesión Reconectada) y `4779` (Sesión Desconectada) reciben en ese mapa un peso x1000, porque en ellos Windows rellena siempre de forma fiable tanto el nombre de la estación como la IP. Un solo 4778/4779 pesa así más que cientos de eventos normales que pudieran contradecirlo. Las IPs externas de atacantes que no tienen sesión asociada se quedan como nodos IP.

Si después de cargar descubres que dos nodos siguen siendo el mismo equipo (por ejemplo, porque tu dataset no tenía evidencias 4778/4779), puedes fusionarlos con la acción `merge-neo4j-nodes` que se muestra al final del artículo.

---

## Queries Cypher

### Ver todo el movimiento lateral

```cypher
MATCH (h1:host)-[r]->(h2:host)
RETURN h1, r, h2
```

### Filtrar por rango temporal

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Excluir cuentas de máquina y conexiones sin usuario

Las cuentas de máquina (terminadas en `$`) y las conexiones sin usuario resuelto (`NO_USER`) generan mucho ruido. Al filtrarlas queda solo el movimiento lateral iniciado por personas:

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
  AND NOT r.target_user_name ENDS WITH '$'
  AND NOT r.target_user_name = 'NO_USER'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Solo conexiones RDP (logon type 10)

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
  AND NOT r.target_user_name ENDS WITH '$'
  AND r.logon_type = '10'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Solo conexiones de red (logon type 3: SMB, PsExec, WMI)

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
  AND NOT r.target_user_name ENDS WITH '$'
  AND r.logon_type = '3'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Cuentas de servicio por convención de nombres

Para cuando tu organización usa un prefijo en las cuentas de servicio (por ejemplo, `SVC_`):

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-10T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-14T00:00:00.000000000Z")
  AND (
    r.target_user_name STARTS WITH 'SVC'
    OR r.subject_user_name STARTS WITH 'SVC'
  )
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Filtrar por usuarios, máquinas e IPs específicas

Cuando ya has identificado cuentas o máquinas sospechosas, esta query saca toda su actividad. Los nombres de máquina y las direcciones se escriben como están en la evidencia, en mayúsculas. Las cuentas, tal como aparecen en el log:

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
  AND NOT r.target_user_name ENDS WITH '$'
  AND NOT r.target_user_name = 'NO_USER'
  AND r.logon_type IN ['3', '10']
  AND (
    (h1.name = 'WS-HR02' OR h2.name = 'WS-HR02')
    OR r.target_user_name IN ['adm.domain', 'm.lopez']
    OR r.subject_user_name IN ['adm.domain', 'm.lopez']
    OR r.src_ip IN ['10.99.88.77', '10.10.1.80']
  )
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Rastrear a un usuario concreto

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE r.target_user_name = 'adm.domain'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Nodos más conectados (objetivos o puntos de pivoting)

Devuelve las máquinas con más conexiones entrantes:

```cypher
MATCH (h1:host)-[r]->(h2:host)
RETURN h2.name AS target, COUNT(r) AS connections
ORDER BY connections DESC
LIMIT 10
```

### Camino temporal entre dos hosts

Es una de las queries que más sirven para reconstruir un incidente. Encuentra todos los caminos entre dos hosts en los que cada salto es cronológicamente posterior al anterior, y con eso da la cadena del ataque tal como ocurrió en el tiempo.

Necesita una carga con `--ungrouped`. En la carga por defecto (agrupada) cada arista guarda solo la fecha del primer evento, y con eso no se puede ordenar una cadena de saltos:

```cypher
MATCH path = (start:host {name:'10.99.88.77'})-[*]->(end:host {name:'SRV-BACKUP'})
WHERE ALL(i IN range(0, size(relationships(path))-2)
  WHERE datetime(relationships(path)[i].time) < datetime(relationships(path)[i+1].time))
RETURN path
ORDER BY length(path)
LIMIT 5
```

Cambia los nombres de host de inicio y fin por los tuyos. El resultado es el avance del atacante por la red, con el orden temporal ya validado:

![Camino temporal mostrando la cadena del ataque](/assets/images/temporal_path.png){:loading="lazy"}

---

## Después de cargar: fusionar dos nodos que son el mismo equipo físico

A veces el cargador no consigue atar un nodo en forma de IP con su gemelo en forma de hostname. Suele pasar cuando el dataset no traía eventos `4778` o `4779` de Security que sirvan de evidencia autoritativa. Masstin incluye una acción `merge-neo4j-nodes` que fusiona los dos nodos en uno: pasa cada relación del nodo viejo al nuevo, conservando el tipo de relación y sus propiedades, y después borra el nodo huérfano. No requiere APOC.

```bash
masstin -a merge-neo4j-nodes \
        --database bolt://localhost:7687 --user neo4j \
        --old-node "10.0.0.10" --new-node "WORKSTATION-A"
```

Por dentro, masstin averigua qué tipos de relación tocan al nodo viejo y ejecuta una query de transferencia por cada tipo. Lo hace así porque Cypher vanilla no permite tipos de relación dinámicos en `CREATE`, y masstin produce un tipo por cada `target_user_name`. Si prefieres ejecutar el Cypher a mano para un tipo concreto `:RELTYPE`, el patrón es:

```cypher
// Aristas SALIENTES de un tipo concreto
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (old:host {name:'10.0.0.10'})-[r:RELTYPE]->(target)
CREATE (new)-[nr:RELTYPE]->(target)
SET nr = properties(r)
DELETE r;

// Aristas ENTRANTES del mismo tipo
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (source)-[r:RELTYPE]->(old:host {name:'10.0.0.10'})
CREATE (source)-[nr:RELTYPE]->(new)
SET nr = properties(r)
DELETE r;

// Borrar el nodo huérfano una vez que ya no tiene aristas
MATCH (old:host {name:'10.0.0.10'}) DELETE old;
```

Si tienes APOC instalado, el equivalente en una sola línea es `CALL apoc.refactor.mergeNodes([new, old], {properties:'combine', mergeRels:false})`. La acción de masstin cubre el caso en que APOC no está disponible, que es lo habitual en una instalación recién hecha.
