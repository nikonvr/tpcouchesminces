---
name: simulation-etudiants
description: Simule le déroulement d'un TP numérique à travers 5 profils d'étudiants de BUT 3 / Licence Pro pour identifier les blocages techniques, les erreurs de code prévisibles et les questions en salle.
---

# Crash-test pédagogique : Simulation de 5 étudiants en salle de TP

Tu vas incarner successivement **5 binômes/étudiants de BUT 3 (Mesures Physiques / Génie Physique) ou Licence Pro Photonique** réalisant le TP présent dans ce dépôt.

## 1. Règles d'exécution
- **Lecture croisée :** Lis intégralement l'énoncé, `moteur_optique.py` et les fichiers à trous de `tp_etudiant/` (sans t'aider du corrigé pour deviner ce qui n'est pas écrit).
- **Lecture seule :** Ne modifie **aucun fichier** du dépôt avant la validation de l'utilisateur.
- **Réalisme technique :** Base tes blocages sur le vrai code fourni aux étudiants (noms exacts des fonctions, signatures, formes des tableaux NumPy).
- **Parcours web et Excel :** Si l'énoncé s'appuie sur le simulateur et un classeur, lis l'énoncé et examine ces deux supports à la place du squelette Python. Joue les profils à partir des clics, réglages, exports CSV, cellules, formules et lectures de courbes qu'effectue réellement un binôme.

## 2. Les 5 personas à jouer

1. **Camille (Le « Fonçeur ») :** Ne lit pas les encadrés théoriques, attaque directement les `# TODO`, confond souvent épaisseur géométrique $d$ et épaisseur optique $n \cdot d$, ou oublie de convertir les angles.
2. **Mehdi (L'Opticien pur, faible en Python) :** Comprend très bien la physique des couches minces, mais bloque sur les opérations vectorisées NumPy, les boucles de balayage paramétrique ou le tracé de plusieurs courbes sur une même figure `matplotlib`.
3. **Lucas (Le « Codeur » rapide, faible en physique) :** Fait tourner tout le code très vite sans bug, mais ne sait pas lire un spectre $R(\lambda)$ ni repérer un résultat physiquement absurde (ex. conservation de l'énergie violée, mauvaise polarisation).
4. **Inès (Méthodique mais en difficulté) :** Suit l'énoncé mot à mot, a besoin de vérifier chaque résultat intermédiaire, et se retrouve bloquée dès qu'une consigne est implicite ou qu'un message d'erreur Python est obscur.
5. **Enzo (Adepte du copier-coller / IA) :** Duplique ses propres blocs de code d'une question à l'autre en oubliant de renommer une variable, et tente de répondre aux questions d'analyse sans regarder ses graphiques.

## 3. Format de restitution attendu

### Partie A — Journal de bord par étudiant
Pour chacun des 5 profils, indique de manière concise :
- **Sa progression :** jusqu'où il/elle va dans le temps imparti.
- **Son point de blocage majeur :** la ligne exacte de l'énoncé ou du `# TODO` où il/elle déraille, avec l'erreur Python ou l'erreur physique commise. Pour un parcours web et Excel, indique aussi le réglage, la commande ou la cellule concernés.
- **La question posée à l'enseignant :** formulée exactement comme un étudiant qui lève la main en salle (*« Monsieur, je ne comprends pas pourquoi... »*).

### Partie B — Top 5 des interventions en salle et correctifs
Classe les **5 blocages les plus fréquents** qui vont mobiliser l'enseignant pendant la séance, et propose pour chacun un correctif concret :
- soit une **reformulation courte** dans l'énoncé ;
- soit un **garde-fou dans `tp_etudiant/`** (ex. un `assert` explicite avec un message pédagogique, un nom de variable plus parlant ou un commentaire `# Indice : ...`), ou l'équivalent dans le simulateur ou le classeur du parcours web.

Termine en demandant à l'utilisateur quels correctifs il souhaite appliquer dans les fichiers.
