---
layout: post
title: "Neo4j and Cypher: Lateral Movement Visualization with masstin"
date: 2026-04-07 05:00:00 +0100
category: tools
section: masstin-graph
order: 10
lang: en
ref: tool-masstin-neo4j
tags: [masstin, neo4j, cypher, graphs, lateral-movement, visualization, tools]
description: "Complete guide to lateral movement visualization in Neo4j with masstin: Cypher queries for time filtering, service accounts, specific users, and pivot detection."
comments: true
image: /assets/images/social/masstin.png
---

## Why visualize in graphs

With 50 machines and thousands of logons, a CSV falls short for finding how the attacker moved. What you need to see is the relationships: which machine connected to which, with what user and when.

Neo4j turns [masstin's](/en/tools/masstin-lateral-movement-rust/) timeline into an interactive graph in which every machine is a node and every lateral connection is an edge. That shows patterns you cannot make out in a table.

---

## Data transformations

This rule only matters once you write queries. If you have not loaded anything yet, you can go to the "Installing Neo4j" section and come back here afterwards.

Masstin keeps the original values from the evidence as far as it can. Node names (hostnames, IPs) are stored as they are, only turned to upper case so that `srv-file01` and `SRV-FILE01` are one node. Dots and hyphens are left alone: `10.10.1.50` stays `10.10.1.50`.

The only transformation applies to **relationship types** (the edge label, which represents the user account). The Cypher language imposes it: relationship types must be valid identifiers and cannot contain dots or hyphens, or start with a number:

| What | Transformation | Example |
|------|----------------|---------|
| Relationship type (user) | Dots, hyphens, spaces → `_`, UPPERCASE, strip `@domain` | `j.garcia@ACME.LOCAL` → `J_GARCIA` |
| Node names (hostnames, IPs) | UPPERCASE only | `srv-file01` → `SRV-FILE01` |
| Properties (src_ip, etc.) | No transformation, the original value is kept | `10.10.1.50` stays `10.10.1.50` |
| Usernames in properties | Only `@domain` suffix stripped | `j.garcia@ACME.LOCAL` → `j.garcia` |

When writing queries, use the original values for node names and properties, and the normalized form only for relationship types.

---

## What time filtering gets you

Of everything masstin's Neo4j visualization gives you, this is the most valuable part.

Masstin groups connections by source machine, destination machine, user and logon type, and stores the earliest date of each group. The consequence is that when you filter by a time range, every connection that already existed before that period is left out.

During incident response the network is full of legitimate lateral movement: service accounts, admins doing their jobs, users accessing file shares. All that noise has been there for months. The attacker's connections, on the other hand, are new.

If you filter for the period when you suspect the attack started, the historical noise disappears and only the connections seen for the first time in that window remain. In seconds you go from an unreadable graph to a clear map of the attacker's movement.

---

## Installing Neo4j

| Platform | Installation |
|----------|-------------|
| Windows | Download from [neo4j.com/download](https://neo4j.com/download/). Install Neo4j Desktop, create a database, and start it. Access the browser at `http://localhost:7474` |
| Linux | `sudo apt install neo4j` or download from [neo4j.com/download](https://neo4j.com/download/). Start with `sudo systemctl start neo4j`. Access at `http://localhost:7474` |
| macOS | `brew install neo4j` or download from [neo4j.com/download](https://neo4j.com/download/). Start with `neo4j start`. Access at `http://localhost:7474` |
| Docker | `docker run -p 7474:7474 -p 7687:7687 -e NEO4J_AUTH=neo4j/password neo4j` |

In Neo4j Desktop, creating the database asks you for a password for the `neo4j` user. Write it down: it is the one masstin will ask for when loading. The database has to be started before you load anything.

The queries in this article are typed in the Neo4j Browser, the page that opens at `http://localhost:7474`: paste them into the query box at the top and run them.

Load data with:

```bash
masstin -a load-neo4j -f timeline.csv --database localhost:7687 --user neo4j
```

Two things to know about this command:

- The password is not in the command. Masstin asks for it on the console when it connects. For a script, put it in the `NEO4J_PASSWORD` environment variable beforehand and it will not ask.
- `--database` takes both forms: `localhost:7687` or the full address `bolt://localhost:7687`. With no scheme, masstin adds `bolt://`.

### Two loading modes: grouped vs ungrouped

The loader has two modes, and each is for a different job.

**Grouped (default)** produces one edge per unique `(destination, user, logon_type)` combination, with a `count` property showing how many events collapsed into it and `time` set to the earliest. It gives the global picture: who talks to whom, how often and with which logon type. Use it for understanding the network topology, mapping trust boundaries and presenting findings to stakeholders.

**Ungrouped (`--ungrouped`)** produces one edge per CSV row and keeps the real timestamp of every event. It is the mode for temporal path hunting, which means finding chronologically coherent attacker routes, where each hop happened after the previous one. Always scope it with `--start-time` / `--end-time`: a full 250k-row timeline loaded ungrouped gives an unusable graph.

| Mode | Use case | Edges |
|------|----------|-------|
| Grouped (default) | Global overview, topology, presentations | ~100-200 |
| `--ungrouped` + time window | Temporal path hunting, incident timeline | 1 per event |

### Loader flags

| Flag | What it does |
|------|--------------|
| `--ungrouped` | One edge per CSV row. Preserves real timestamps for temporal path queries. |
| `--start-time "YYYY-MM-DD HH:MM:SS"` | Drop rows earlier than this before building the graph. |
| `--end-time "YYYY-MM-DD HH:MM:SS"` | Drop rows later than this. |

```bash
# Global overview (default) — who talks to whom
masstin -a load-neo4j -f timeline.csv --database localhost:7687 --user neo4j

# Temporal hunting — every event in a 30-minute window
masstin -a load-neo4j -f timeline.csv --database localhost:7687 --user neo4j \
        --ungrouped --start-time "2026-03-15 14:00:00" --end-time "2026-03-15 14:30:00"
```

### IP and hostname unification

The same physical host often appears in different events sometimes as an IP and sometimes as a hostname. Masstin builds an internal frequency map and resolves the two to a single graph node without being asked. Events `4778` (Session Reconnected) and `4779` (Session Disconnected) carry an x1000 weight in that map, because in them Windows always fills in both the workstation name and the IP reliably. A single 4778/4779 therefore outweighs hundreds of conflicting normal events. External attacker IPs that have no matching session stay as IP nodes.

If after loading you find that two nodes are still the same machine (for example, because there was no 4778/4779 evidence in your dataset), you can fuse them with the `merge-neo4j-nodes` action shown at the end of this article.

---

## Cypher queries

### View all lateral movement

```cypher
MATCH (h1:host)-[r]->(h2:host)
RETURN h1, r, h2
```

### Filter by time range

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Exclude machine accounts and unresolved users

Machine accounts (ending in `$`) and connections without a resolved user (`NO_USER`) generate a lot of noise. With them filtered out, only the lateral movement started by people is left:

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
  AND NOT r.target_user_name ENDS WITH '$'
  AND NOT r.target_user_name = 'NO_USER'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### RDP-only connections (logon type 10)

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
  AND NOT r.target_user_name ENDS WITH '$'
  AND r.logon_type = '10'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Network logons only (logon type 3: SMB, PsExec, WMI)

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")
  AND datetime(r.time) <= datetime("2026-03-13T00:00:00.000000000Z")
  AND NOT r.target_user_name ENDS WITH '$'
  AND r.logon_type = '3'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Service accounts by naming convention

For when your organization uses a prefix for service accounts (for example, `SVC_`):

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

### Filter by specific users, hosts and IPs

Once you've identified suspicious accounts or machines, this query pulls all of their activity. Machine names and addresses are written as they are in the evidence, in upper case. Accounts, as they appear in the log:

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

### Trace a specific user

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE r.target_user_name = 'adm.domain'
RETURN h1, r, h2
ORDER BY datetime(r.time)
```

### Most connected nodes (targets or pivot points)

Returns the machines with the most incoming connections:

```cypher
MATCH (h1:host)-[r]->(h2:host)
RETURN h2.name AS target, COUNT(r) AS connections
ORDER BY connections DESC
LIMIT 10
```

### Temporal path between two hosts

This is one of the most useful queries for reconstructing an incident. It finds all paths between two hosts in which each hop is chronologically later than the previous one, and that gives you the attack chain as it happened in time.

It needs a load made with `--ungrouped`. In the default (grouped) load each edge keeps only the date of the first event, and a chain of hops cannot be ordered with that:

```cypher
MATCH path = (start:host {name:'10.99.88.77'})-[*]->(end:host {name:'SRV-BACKUP'})
WHERE ALL(i IN range(0, size(relationships(path))-2)
  WHERE datetime(relationships(path)[i].time) < datetime(relationships(path)[i+1].time))
RETURN path
ORDER BY length(path)
LIMIT 5
```

Replace the start and end host names with your own. The result is the attacker's progress through the network, with the time order already validated:

![Temporal path showing attack chain](/assets/images/temporal_path.png){:loading="lazy"}

---

## After loading: merge two nodes that are the same physical host

Sometimes the loader cannot tie an IP-shaped node to its hostname-shaped twin. That usually happens when the dataset had no `4778` or `4779` Security events to act as authoritative evidence. Masstin ships with a `merge-neo4j-nodes` action that fuses the two nodes into one: it moves every relationship from the old node to the new one, keeping the relationship type and its properties, and then deletes the orphan node. It does not require APOC.

```bash
masstin -a merge-neo4j-nodes \
        --database bolt://localhost:7687 --user neo4j \
        --old-node "10.0.0.10" --new-node "WORKSTATION-A"
```

Internally, masstin finds out which relationship types touch the old node and runs one transfer query per type. It does so because vanilla Cypher does not allow dynamic relationship types in `CREATE`, and masstin produces one type per `target_user_name`. If you prefer to run the Cypher manually for a single type `:RELTYPE`, the pattern is:

```cypher
// Outgoing edges of one specific type
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (old:host {name:'10.0.0.10'})-[r:RELTYPE]->(target)
CREATE (new)-[nr:RELTYPE]->(target)
SET nr = properties(r)
DELETE r;

// Incoming edges of the same type
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (source)-[r:RELTYPE]->(old:host {name:'10.0.0.10'})
CREATE (source)-[nr:RELTYPE]->(new)
SET nr = properties(r)
DELETE r;

// Delete the orphan node once all of its edges are gone
MATCH (old:host {name:'10.0.0.10'}) DELETE old;
```

If you have APOC installed, the equivalent one-liner is `CALL apoc.refactor.mergeNodes([new, old], {properties:'combine', mergeRels:false})`. The masstin action covers the case where APOC is not available, which is most fresh installs.
