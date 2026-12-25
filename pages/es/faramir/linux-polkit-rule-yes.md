---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-polkit-rule-yes"
permalink: "/es/artifacts/faramir/linux-polkit-rule-yes/"
title: "Decisiones de autorización de polkit"
description: "Una decisión afirmativa puede estar limitada a una acción y a un grupo. Conserva las condiciones completas y el orden de las reglas."
system: "Linux"
source_path: "/etc/polkit-1/rules.d/ · /usr/share/polkit-1/rules.d/ · *.pkla"
technique: "linux:polkit:rule_yes"
action: "get-linux-persistence"
artifacts: ["linux:polkit:rule_yes"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L143"
external: "https://manpages.debian.org/bookworm/polkitd/polkit.8.en.html"
reference: "Debian · polkit.8"
related: [{"name": "Reglas NOPASSWD de sudo", "slug": "linux-sudoers-nopasswd"}, {"name": "Excepciones Defaults de sudo", "slug": "linux-sudoers-defaults-override"}, {"name": "Cuentas adicionales con UID 0", "slug": "linux-account-uid-zero"}]
image: "/assets/images/social/faramir.png"
---

Una decisión afirmativa puede estar limitada a una acción y a un grupo. Conserva las condiciones completas y el orden de las reglas.

## Qué contrastar

Comprueba el tipo de sesión y los grupos del usuario en la fecha investigada. La regla no identifica una operación ya realizada.
