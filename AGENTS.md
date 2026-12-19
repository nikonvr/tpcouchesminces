# TP de couches minces optiques

> **Guides de style et de conception** : lire [`Annexe_locale_guides.md`](Annexe_locale_guides.md), [`Fabien_Lemarchand_Style_cours_FR.md`](Fabien_Lemarchand_Style_cours_FR.md) (§ 3.1 et § 3.3) et [`Fabien_Lemarchand_Style_TP_TD_quizz_examens_FR.md`](Fabien_Lemarchand_Style_TP_TD_quizz_examens_FR.md) avant toute rédaction ou relecture d'énoncé, d'aide repliable ou de corrigé.

## Parcours IUT 2027

- Public de référence : BUT 3 FI, parcours MCPC. Organiser le TP en deux séances de quatre heures et prévoir un échange des rôles entre simulation et tableur. Faire rédiger progressivement dans Word un document par binôme, remis en PDF à la fin de la séance 2.
- Distribuer un énoncé étudiant unique en PDF, avec les rappels et modes opératoires nécessaires à chaque activité. Le simulateur et le classeur accompagnent ce PDF. Garder la source de mise en page dans `sources/IUT 2027/`.
- Donner la priorité à l'assemblage des empilements, à la mesure des spectres et à leur interprétation. Couvrir quart d'onde, demi-onde, miroir de Bragg, incidence oblique et tolérances de dépôt. Pour le Monte-Carlo, partir d'un exemple court qui définit tirage, conformité et rendement.
- Le simulateur HTML fournit le calcul matriciel d'Abelès. Utiliser Excel pour exploiter ses exports et donner à l'étudiant des formules à construire. Garder les références et les réponses du corrigé dans `enseignant/`, hors des ressources distribuées.
- Terminer le parcours IUT 2027 par la synthèse de design et de performances attendues du passe-bande réalisé à Fresnel avec Antonin Moreau. Utiliser `GUIDE_MIGRATION_ET_ACTIONS_TP.md` pour ses conventions. Conserver 18 couches, dans l'ordre substrat vers air, et limiter BFGS aux couches 16 à 18.

## Conventions physiques

- Longueurs d'onde et épaisseurs géométriques en nm. Angles d'incidence en degrés dans les commandes étudiantes et conversion en radians dans le moteur.
- Convention Macleod : dépendance temporelle `exp(+iωt)` et indice `n - iκ`, avec `κ ≥ 0` pour un milieu passif. Une référence indépendante peut employer la convention conjuguée si elle reste cohérente de bout en bout.
- À incidence normale, une couche quart d'onde vérifie `n·d = λ₀/4`. Une couche demi-onde vérifie `n·d = λ₀/2`. Relier TE à S et TM à P.
- Indiquer si les valeurs de R et T sont des fractions ou des nombres exprimés en %. Identifier comme simulé tout scénario de défaut sans fichier de mesure fourni.

## Vérification

- Exécuter `python tests/lancer.py physique algorithmes` si le moteur, une valeur de référence ou un calcul de qualification change. Utiliser `python audit_verification_numerique.py` pour les cas élémentaires et la référence Fresnel.
- Pour un énoncé ou un classeur, vérifier les durées, les liens, l'alignement entre les consignes, les cellules et les commandes du simulateur, puis recalculer au moins un cas de contrôle.
- Si un exercice Python est demandé, privilégier NumPy vectorisé, des tâches simples balisées `# TODO` et des tracés avec axes, unités et légendes. Exécuter le corrigé correspondant avec les avertissements numériques traités comme des erreurs.
