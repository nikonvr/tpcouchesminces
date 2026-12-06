---
name: audit-physique-optique
description: Audite les calculs et résultats de référence des couches minces optiques après une modification du moteur, du protocole de qualification ou d'un corrigé numérique.
---

# Auditer les calculs optiques

1. Lire les conventions d'`AGENTS.md`. Rejouer `python tests/lancer.py physique algorithmes` et, pour la référence Fresnel, `python audit_verification_numerique.py`. Utiliser les cas existants avant d'ajouter un contrôle ciblé.
2. Contrôler les cas limites avec R et T exprimées comme fractions. Pour des diélectriques transparents dans un cas propagatif, vérifier `max(abs(R+T-1)) < 1e-12`. Vérifier l'égalité des réflectances TE et TM à 0° à `1e-14` près. À la longueur d'onde de conception, vérifier qu'une monocouche demi-onde transparente retrouve la réflectance du substrat nu, à la précision numérique. Vérifier `R = 0,04` à incidence normale sur une interface air/verre `n = 1,5`.
3. Pour un milieu absorbant, vérifier la passivité et le signe de l'atténuation avec la convention déclarée. Si une référence conjugue la convention, comparer les grandeurs physiques après avoir aligné le cas et les conditions limites.
4. Pour la qualification Fresnel, vérifier l'ordre et le nombre de couches, le verrouillage BFGS, les bandes, les seuils et la graine. Vérifier que le Monte-Carlo perturbe les 18 couches avant de comparer nominal et optimisé. Reproduire et isoler tout écart avant de modifier le moteur.
