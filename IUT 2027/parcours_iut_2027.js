// Le parcours réutilise les vues étudiantes du banc de simulation.
const parcoursIut2027 = new Map([
    ['indices', {
        exercice: 1,
        consigne: 'A1. Comparez les courbes n(λ) et k(λ). Relevez les indices du ZnS et de l’YF₃ à 550 nm pour la séance 2.'
    }],
    ['dioptre', {
        exercice: 2,
        consigne: 'A2. Sans couche, passez en mode « Angle θ » à 550 nm. Cherchez le minimum de Rₚ, puis inversez les milieux pour la réflexion totale.'
    }],
    ['monocouche', {
        exercice: 3,
        consigne: 'A3. Rétablissez air → BK7. Comparez le substrat nu à la monocouche antireflet de 1 puis 2 QWOT.'
    }],
    ['bicouche', {
        exercice: 4,
        consigne: 'B1. Ajustez les épaisseurs de ZnS et d’YF₃ en nm pour réduire la réflectance à 550 nm.'
    }],
    ['bragg', {
        exercice: 6,
        consigne: 'B2–B3. Comparez les miroirs à 7, 9, 11 et 13 couches. À 45°, comparez S et P sur le miroir à 13 couches.'
    }],
    ['cavite', {
        exercice: 7,
        consigne: 'C1–C2. Faites varier le nombre de périodes et l’épaisseur de cavité. Au voisinage de 600 nm, cherchez une largeur à mi-hauteur de 1 à 3 nm.'
    }],
    ['synthese', {
        exercice: 5,
        consigne: 'C3. Minimisez la réflectance moyenne sur le visible. Comparez l’optimisation des épaisseurs et une insertion par la méthode des aiguilles.'
    }],
    ['fresnel', {
        exercice: 8,
        consigne: 'D1–D2. Chargez la référence Fresnel, relevez le spectre de A et enregistrez le projet. Optimisez les couches 16 à 18, puis relevez le spectre de B et enregistrez ce second projet.'
    }],
    ['qualification', {
        exercice: 8,
        consigne: 'D3–D4. Avant de copier chaque ligne dans Excel, vérifiez le projet, N = 1 000 et Δd. Capturez A puis B à Δd = 2 nm.'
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
