---
layout: hub
title: "Herramientas"
description: "Elige una herramienta para ver la demostración y explorar sus guías y ejemplos."
lang: es
ref: tools
permalink: /es/tools/
tools:
  - name: masstin
    img: masstin.webp
    q: "¿Quién inició sesión dónde?"
    text: "Todos los logins de una red en una sola timeline, con hunt y visor propio."
  - name: caarea
    img: caarea.webp
    q: "¿Qué se ejecutó?"
    text: "Evidencias de ejecución, timeline y árboles de procesos en Windows y Linux."
  - name: faramir
    img: faramir.svg
    q: "¿Qué persiste?"
    text: "Persistencia en Windows y Linux, incluidas las entradas recuperadas."
  - name: allymacb
    img: allymacb.svg
    q: "¿Qué hizo el sistema de ficheros?"
    text: "La timeline MACB, con las fechas falseadas señaladas."
  - name: etcdump
    img: etcdump-card.svg
    q: "¿Cómo estaba configurado ese Linux?"
    text: "La configuración de cada Linux, como texto y como timeline."
groups:
  - title: "Empieza aquí"
    section: family
    anchor: start
    text: "Cómo cruzar cronologías y hallazgos de varias herramientas en el mismo caso."
  - title: "Las piezas comunes"
    section: common
    anchor: common
    text: "Las bibliotecas que comparten todas las herramientas."
    links:
      - title: "evidencefs"
        url: "https://github.com/jupyterj0nes/evidencefs"
        text: "Un solo lector para imágenes, volúmenes, shadow copies, triages y archivos."
      - title: "blockcarve"
        url: "https://github.com/jupyterj0nes/blockcarve"
        text: "El carving por bloques que usan todas, con validadores de estructura."
      - title: "dirtyhive"
        url: "https://github.com/jupyterj0nes/dirtyhive"
        text: "Hives de registro sucios: transaction logs aplicados y claves borradas recuperadas."
  - title: "En preparación"
    anchor: soon
    text: "Herramientas terminadas o casi, todavía sin publicar."
    soon:
      - title: "agentc00pr: el banco de trabajo del caso"
      - title: "opentrail: qué se abrió"
      - title: "leaktrail: qué salió de la máquina"
      - title: "webfoot: qué hizo en el navegador"
      - title: "hivedump: el registro entero como timeline"
      - title: "hostsweep: YARA, IOC y Sigma sobre la evidencia"
      - title: "lunarrust: triage de sistemas Unix por CVE"
  - title: "Anteriores y contribuidas"
    section: legacy
    anchor: legacy
image: /assets/images/social/tools.png
---
