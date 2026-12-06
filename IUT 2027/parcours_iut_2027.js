// Le parcours réutilise les vues étudiantes du banc de simulation.
const parcoursIut2027 = new Map([
    ['monocouche', {
        exercice: 3,
        consigne: 'A1. Pour le BK7 nu, utilisez « Repartir de zéro ». Choisissez ensuite l’unité QWOT et saisissez 1 puis 2 dans la ligne de la couche.'
    }],
    ['bragg', {
        exercice: 6,
        consigne: 'A2–A3. Mesurez le miroir à 7 couches avant de mémoriser sa courbe. À 0°, relevez la courbe commune à S et P. Comparez S et P à 30° et 45°.'
    }],
    ['cavite', {
        exercice: 7,
        consigne: 'B1–B3. Mesurez à mi-hauteur la résonance proche de 550 nm. Pour Excel, prenez la longueur d’onde et T_moy (5e colonne de « CSV spectre »).'
    }],
    ['indices', {
        exercice: 1,
        consigne: 'C2. Dans l’inspection des matériaux, choisissez ZnS puis YF₃ et lisez n à 550 nm.'
    }],
    ['fresnel', {
        exercice: 8,
        consigne: 'C2–C3. Chargez la référence Fresnel, mesurez et exportez A. Optimisez les couches 16 à 18, puis mesurez et exportez B.'
    }],
    ['qualification', {
        exercice: 8,
        consigne: 'D1–D3. Avant de copier chaque ligne dans Excel, vérifiez le projet, N = 1 000 et Δd. Capturez A puis B à Δd = 2 nm.'
    }]
]);

window.addEventListener('DOMContentLoaded', () => {
    const navigation = document.getElementById('iutNavigation');
    const consigne = document.getElementById('iutConsigne');
    const links = Array.from(navigation.querySelectorAll('a[href^="#"]'));

    function afficherEtape() {
        const demande = location.hash.slice(1);
        const reprise = Array.from(parcoursIut2027).find(([, etape]) => etape.exercice === appState.exercise);
        const cle = parcoursIut2027.has(demande) ? demande : (reprise?.[0] ?? 'monocouche');
        const etape = parcoursIut2027.get(cle);
        document.documentElement.dataset.iutEtape = cle;
        document.documentElement.dataset.iutExercice = etape.exercice;
        for (const link of links) {
            if (link.hash === '#' + cle) link.setAttribute('aria-current', 'step');
            else link.removeAttribute('aria-current');
        }
        consigne.textContent = etape.consigne;
        if (appState.uiMode !== 'etudiant' || appState.exercise !== etape.exercice) {
            enterExercise(etape.exercice);
        }
    }

    afficherEtape();
    window.addEventListener('hashchange', afficherEtape);
});
