// Le parcours réutilise les vues étudiantes du banc de simulation.
const parcoursIut2027 = new Map([
    ['monocouche', {
        exercice: 3,
        consigne: 'A1. Comparez le BK7 nu, le quart d’onde et la demi-onde. Pour repartir du BK7 nu, utilisez « Repartir de zéro ».'
    }],
    ['bragg', {
        exercice: 6,
        consigne: 'A2–A3. Mémorisez le premier miroir. À 0°, relevez la courbe commune à S et P. Comparez S et P à 30° et 45°.'
    }],
    ['cavite', {
        exercice: 7,
        consigne: 'B1–B3. Mesurez à mi-hauteur la résonance proche de 550 nm, puis utilisez « CSV spectre » pour Excel.'
    }],
    ['indices', {
        exercice: 1,
        consigne: 'C2. Dans l’inspection des matériaux, choisissez ZnS puis YF₃ et lisez n à 550 nm.'
    }],
    ['fresnel', {
        exercice: 8,
        consigne: 'C2–C3. Chargez la référence Fresnel dans « Formule symbolique » et exportez A avant d’optimiser les couches 16 à 18 pour B.'
    }],
    ['qualification', {
        exercice: 8,
        consigne: 'D1–D3. Après l’essai sur B, importez les projets A puis B et comparez-les avec les mêmes réglages Monte-Carlo.'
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
