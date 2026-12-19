// Le numéro d’exercice sélectionne les panneaux, la clé indique l’étape du TP.
// C1 à C3 partagent le même banc. Passer à la suite ne modifie pas le montage.
const parcoursIut2027 = new Map([
    ['indices', [1, 'A1', 5, 'À 550 nm, quels matériaux absorbent peu et ont des indices très différents ? Comparez n et k sur les deux graphes.']],
    ['dioptre', [2, 'A2', 5, 'Prévoyez la réflexion du verre nu. Repartez de zéro, puis comparez S et P en mode Angle θ.']],
    ['monocouche', [3, 'A3', 6, 'Rétablissez le sens air → BK7 à 0°. Comparez le verre nu, le quart d’onde et la demi-onde à 550 nm.']],
    ['bicouche', [4, 'B1', 6, 'Inversez les rôles. Appliquez H L, passez en nm et partez de 80 nm et 70 nm. Modifiez une épaisseur à la fois.']],
    ['synthese', [5, 'B2', 7, 'Que vaut le réglage de B1 de 400 à 750 nm ? Relevez le mérite, puis comparez les résultats avant et après BFGS à partir de deux couches de 150 nm.']],
    ['bragg', [6, 'B3', 8, 'Mémorisez les miroirs à 7, 9 et 11 couches. Gardez les 13 couches actives. En B4, inclinez le miroir sans modifier θ₀ réf.']],
    ['cavite', [7, 'C1', 9, 'Reprenez le miroir à 13 couches à 0°. Mémorisez T avant de doubler uniquement la couche 7. Comparez au verre nu de A2.']],
    ['largeur', [7, 'C1-reprise', 10, 'À 550 nm, comparez les quatre cavités. Pour chaque pic, fixez le repère à la moitié de son maximum.']],
    ['raie', [7, 'C2', 10, 'Choisissez votre première formule. Réglez λ₀ réf. à 600 nm et mesurez le pic entre 590 et 610 nm.']],
    ['bandes', [7, 'C3', 11, 'Revenez à la première cavité de C1 à 550 nm. Comparez le sommet du pic à la moyenne sur 535–565 nm.']],
    ['fresnel', [8, 'D1', 12, 'Inversez les rôles. Calculez les 18 épaisseurs avant de charger la référence Fresnel. Exportez le projet A et son spectre.']],
    ['reglage', [8, 'D2', 13, 'Partez de A. Contrôlez les verrous, puis optimisez les couches 16 à 18. Exportez B et notez votre choix avant de simuler le dépôt.']],
    ['qualification', [8, 'D3', 16, 'Importez A, puis B. Pour chacun, faites les trois essais à 1, 2 et 5 nm avec 1 000 tirages. À 2 nm, capturez le résultat avant de poursuivre.']]
]);

function iutControleExport(cle) {
    if (cle !== 'bandes' && cle !== 'fresnel') return '';
    const s = appState;
    if (s.mode !== 'spectral' || s.designL0 !== 550 || s.designIncDeg !== 0 || s.incSpecDeg !== 0 ||
        s.superstrat !== 'Air' || s.substrat !== 'BK7' || s.considerBackside)
        return 'Rétablissez Spectre λ, air → BK7, λ₀ réf. à 550 nm, les deux angles à 0° et la face arrière décochée.';
    const expected = parseStackFormula(cle === 'bandes' ? '(HL)^3 2H (LH)^3' : FRESNEL18_FORMULA);
    if (s.layers.length !== expected.length || expected.some((l, i) => {
        const actual = s.layers[i];
        return l.matId !== actual.matId || Math.abs(getPhysicalThicknessNm(l,550,0,1) - getPhysicalThicknessNm(actual,550,0,1)) > 0.051;
    })) return cle === 'bandes' ? 'Reprenez la première formule de C1.2 avant de copier.' :
        'Ce spectre ne correspond pas au modèle nominal A. Rechargez votre projet A pour D1.';
    return '';
}

window.addEventListener('DOMContentLoaded', () => {
    const byId = id => document.getElementById(id);
    const nav = byId('iutNavigation');
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const choix = byId('iutActivite');
    nav.querySelectorAll('.iut-seance').forEach(seance => {
        const groupe = document.createElement('optgroup');
        groupe.label = seance.querySelector('strong').textContent;
        seance.querySelectorAll('a').forEach(lien => groupe.append(new Option(lien.textContent, lien.hash.slice(1))));
        choix.append(groupe);
    });
    choix.addEventListener('change', () => { location.hash = choix.value; });
    const mcRuns = byId('selMonteCarloRuns');
    mcRuns.addEventListener('change', () => mcRuns.dataset.userTouched = '1');

    // Le collage rapide reprend les mêmes valeurs que A et E du fichier XLSX.
    // Le spectre actif et ses courbes mémorisées restent disponibles séparément.
    const dest = {bandes: ['B9', 'H6', 'C3'], fresnel: ['D9', 'I6', 'D1']};
    const sep = byId('selExportDecimalSpectre');
    sep.value = appState.exportDecimalSep || ',';
    sep.addEventListener('change', () => setExportDecimalSep(sep.value));
    const status = byId('iutCopieEtat');
    byId('btnCopierSpectre').addEventListener('click', async () => {
        const cle = document.documentElement.dataset.iutEtape;
        if (!dest[cle]) return;
        const [cell, count] = dest[cle];
        byId('iutCopieManuelle').hidden = true;
        const erreur = iutControleExport(cle);
        if (erreur) { status.textContent = erreur; return; }
        const calc = sampleOpticalCurve(430, 700, 0.1, l => computeTMMPoint(l, 0, appState));
        const rows = calc.x.map((x, i) => [csvNum(x, 2), csvNum(calc.T_avg[i], 4)]);
        const tsv = rows.map(r => r.join('\t')).join('\r\n');
        const ok = '2 701 lignes copiées. Collez les valeurs en Spectres!' + cell + ' et vérifiez ' + count + ' = 541.';
        try {
            await navigator.clipboard.writeText(tsv);
            status.textContent = ok;
        } catch {
            // Les navigateurs peuvent refuser l’accès au presse-papiers en file://.
            const area = byId('iutCopieManuelle');
            area.value = tsv;
            area.hidden = false;
            area.focus();
            area.select();
            let copied = false;
            try { copied = document.execCommand('copy'); } catch {}
            area.hidden = copied;
            if (copied) byId('btnCopierSpectre').focus();
            status.textContent = copied ? ok : 'Les deux colonnes sont sélectionnées. Faites Ctrl+C puis collez en Spectres!' + cell + '.';
        }
    });
    function afficherEtape() {
        const demande = location.hash.slice(1);
        let last;
        try { last = localStorage.getItem('iut2027.etape'); } catch {}
        const reprise = [...parcoursIut2027].find(([, [n]]) => n === appState.exercise);
        const cle = parcoursIut2027.has(demande) ? demande :
            (parcoursIut2027.get(last)?.[0] === appState.exercise && last ? last : reprise?.[0] ?? 'indices');
        const [exercice, aide, page, consigne] = parcoursIut2027.get(cle);
        try { localStorage.setItem('iut2027.etape', cle); } catch {}
        choix.value = cle;
        document.documentElement.dataset.iutEtape = cle;
        document.documentElement.dataset.iutExercice = exercice;
        for (const link of links) {
            if (link.hash === '#' + cle) link.setAttribute('aria-current', 'step');
            else link.removeAttribute('aria-current');
        }
        byId('iutConsigne').textContent = consigne;
        byId('iutAides').href = 'aides.html#' + aide;
        byId('iutPage').href = 'tp_couches_minces_iut_2027.pdf#page=' + page;
        byId('iutPage').textContent = 'Énoncé p. ' + page;
        byId('iutTransfert').hidden = !dest[cle];
        byId('iutCopieManuelle').hidden = true;
        status.textContent = '';
        if (dest[cle]) byId('iutDestination').textContent = '430–700 nm · Collez en Spectres!' + dest[cle][0] + ' sans en-tête.';
        if (appState.uiMode !== 'etudiant' || appState.exercise !== exercice) enterExercise(exercice);
        if (cle === 'qualification' && !mcRuns.dataset.userTouched && mcRuns.value !== '1000') {
            mcRuns.value = '1000';
            mcRuns.dispatchEvent(new Event('change'));
            delete mcRuns.dataset.userTouched;
        }
    }
    afficherEtape();
    window.addEventListener('hashchange', afficherEtape);
});
