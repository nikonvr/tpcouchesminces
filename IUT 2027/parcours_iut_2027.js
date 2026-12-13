// Le parcours réutilise les vues étudiantes du banc de simulation.
const parcoursIut2027 = new Map([
    ['indices', {
        exercice: 1,
        consigne: 'A1. Survolez chaque graphe à 550 nm pour lire n et k. Gardez trois décimales pour les indices du ZnS et de l’YF₃ de la salle blanche Fresnel.'
    }],
    ['dioptre', {
        exercice: 2,
        consigne: 'A2. Sans couche, vérifiez R et T à 0° et 550 nm. En mode « Angle θ », cherchez le minimum de Rₚ de 0 à 80°. Sauvegardez la figure avant d’inverser les milieux.'
    }],
    ['monocouche', {
        exercice: 3,
        consigne: 'A3. Rétablissez air → BK7 et les deux angles à 0°. Comparez le verre nu à la monocouche de 1 puis 2 QWOT à 550 nm. Revenez à 1 QWOT pour mesurer les deux passages à R = 0,5 %.'
    }],
    ['bicouche', {
        exercice: 4,
        consigne: 'B1. Inversez les rôles. Appliquez H L, choisissez les unités en nm puis partez de H = 80 nm et L = 70 nm. Ajustez une épaisseur à la fois pour réduire R à 550 nm.'
    }],
    ['bragg', {
        exercice: 6,
        consigne: 'B2–B3. Mémorisez les miroirs à 7, 9 et 11 couches. Gardez les 13 couches actives. En B3, passez à 45° en gardant θ₀ réf. à 0°. À 3 h 30, ouvrez C1–C2 pour commencer C1.1.'
    }],
    ['cavite', {
        exercice: 7,
        consigne: 'C1.1 en fin de séance 1 · Mesurez quatre pics à 550 nm. C1.2 en séance 2 · Exportez la première cavité sur 430–700 nm pour Excel. C2 · Passez λ₀ réf. à 600 nm et visez une largeur de 1 à 3 nm.'
    }],
    ['synthese', {
        exercice: 5,
        consigne: 'C3. Partez de H et L à 150 nm chacune. Comparez R moyen de 400 à 750 nm avant et après optimisation des épaisseurs. L’insertion d’une aiguille est un bonus.'
    }],
    ['fresnel', {
        exercice: 8,
        consigne: 'D1–D2. Inversez les rôles. Calculez les 18 épaisseurs à 550 nm avant de charger la référence Fresnel. Sauvegardez Fresnel_A.json, optimisez uniquement les couches 16 à 18 puis sauvegardez Fresnel_B.json.'
    }],
    ['qualification', {
        exercice: 8,
        consigne: 'D3–D4. Faites les trois essais de A puis les trois de B à 1, 2 et 5 nm avec N = 1 000. À 2 nm, capturez le résultat dans le comparateur avant de passer à 5 nm. Suivez le tableau page 14.'
    }]
]);

window.addEventListener('DOMContentLoaded', () => {
    const navigation = document.getElementById('iutNavigation');
    const consigne = document.getElementById('iutConsigne');
    const links = Array.from(navigation.querySelectorAll('a[href^="#"]'));
    const mcRunsSelect = document.getElementById('selMonteCarloRuns');
    mcRunsSelect?.addEventListener('change', () => {
        mcRunsSelect.dataset.userTouched = '1';
    });

    function afficherEtape() {
        const demande = location.hash.slice(1);
        const reprise = Array.from(parcoursIut2027).find(([, etape]) => etape.exercice === appState.exercise);
        const cle = parcoursIut2027.has(demande) ? demande : (reprise?.[0] ?? 'indices');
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
        if (cle === 'qualification' && mcRunsSelect && !mcRunsSelect.dataset.userTouched && mcRunsSelect.value !== '1000') {
            mcRunsSelect.value = '1000';
            mcRunsSelect.dispatchEvent(new Event('change'));
            delete mcRunsSelect.dataset.userTouched;
        }
    }

    afficherEtape();
    window.addEventListener('hashchange', afficherEtape);
});
