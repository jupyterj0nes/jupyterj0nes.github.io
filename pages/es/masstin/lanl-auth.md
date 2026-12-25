---
layout: "masstin-source"
lang: "es"
ref: "ma-lanl-auth"
permalink: "/es/artifacts/masstin/lanl-auth/"
title: "LANL · Autenticaciones del conjunto de investigación"
description: "El conjunto de Los Alamos utiliza identificadores anonimizados y tiempos relativos. La regla distingue resultados para la operación LogOn. El muestreo incluido en el repositorio sirve para comprobar el formato."
system: "YAML"
source_path: "rules/datasets/lanl-auth.yaml"
artifacts: ["LogOn", "LogOn"]
action: "parse-custom"
search_ids: "auth.txt time src dst auth LogOn Success Fail FAILED_LOGON SUCCESSFUL_LOGON datasets"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mordor", "name": "OTRF Security Datasets · JSON de Mordor"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "auth.txt time src dst auth LogOn Success Fail"
---

El conjunto de Los Alamos utiliza identificadores anonimizados y tiempos relativos. La regla distingue resultados para la operación `LogOn`. El muestreo incluido en el repositorio sirve para comprobar el formato.

## Qué contrastar

Mantén el origen temporal de este conjunto separado del de un incidente. Antes de interpretar un hueco, comprueba si el tipo de operación de esas líneas entraba en la regla.
