// Le numéro d’exercice sélectionne les panneaux, la clé indique l’étape du TP.
// C1 à C3 partagent le même banc. Passer à la suite ne modifie pas le montage.
const parcoursIut2027 = new Map([
    ["dioptre", [2, "A1", 2, "Estimez le reflet, puis préparez le verre nu. À 550 nm, gardez R et T pour comparer le premier film."]],
    ["monocouche", [3, "A2", 3, "Ajoutez un seul film antireflet idéal. Comparez 1 puis 2 QWOT sur la même ligne et revenez au premier réglage."]],
    ["indices", [1, "A3", 4, "Comparez le calcul du verre nu à A1. À 550 nm, relevez les indices de Si, SiO₂ et Au, puis étudiez les deux matériaux de la salle blanche."]],
    ["bicouche", [4, "B1", 5, "Changez de pilote. Appliquez H L et passez en nm. Partez de 80 et 70 nm, puis modifiez une seule épaisseur à la fois."]],
    ["synthese", [5, "B2", 6, "Observez le couple de B1 de 400 à 750 nm. Comparez ensuite le mérite avant et après BFGS à partir de deux couches de 150 nm."]],
    ["bragg", [6, "B3", 7, "Changez de pilote. Mémorisez 7, 9 et 11 couches puis gardez le miroir à 13 couches actif. Enregistrez la superposition avant de passer à B4."]],
    ["polarisations", [2, "B4", 8, "Après avoir sauvegardé la figure de B3, isolez le verre nu. En mode Angle θ à 550 nm, comparez S et P. Le miroir reste disponible dans cet onglet."]],
    ["incidence", [6, "B5", 9, "Reprenez le miroir de B3. Seule l’incidence du calcul passe à 45°. Comparez les deux polarisations au seuil de 90 %."]],
    ["cavite", [7, "C1", 10, "Changez de pilote. Reprenez le miroir à incidence normale et mémorisez T. Doublez uniquement la couche 7 et comparez à A1. Sauvegardez vos documents."]],
    ["largeur", [7, "C1-reprise", 11, "Appliquez chaque formule et cliquez sur « Agrandir le pic ». Placez le repère à la moitié du maximum du pic central."]],
    ["raie", [7, "C2", 12, "Réglez λ₀ réf. à 600 nm et mesurez le pic entre 590 et 610 nm. Ne changez qu’un paramètre à la fois."]],
    ["bandes", [7, "C3", 13, "Changez de pilote. Revenez à la première cavité de C1 à 550 nm. Comparez le maximum du pic à la moyenne sur 535–565 nm."]],
    ["fresnel", [8, "D1", 15, "Changez de pilote. Calculez les 18 épaisseurs avec les indices de A3 avant de charger le filtre. Exportez le projet A et son spectre."]],
    ["reglage", [8, "D2", 17, "Partez de A. Contrôlez les verrous, puis optimisez les couches 16 à 18. Exportez B et notez votre choix avant dépôt."]],
    ["qualification", [8, "D3", 18, "Changez de pilote. Importez A, puis B. Pour chacun, testez 1, 2 et 5 nm avec 1000 tirages et collez la ligne dans Excel. À 2 nm, mémorisez les résultats dans le comparateur, puis gardez son image pour Word."]],
    ["decision", [8, "D4", 20, "Gardez la comparaison à 2 nm. Dans Monte-Carlo, tracez B28:D31 et comparez les deux bornes de chaque intervalle au seuil."]],
]);

// Rappel du contenu attendu dans le compte rendu, repris de l’énoncé.
const iutAGarder = {
    dioptre: 'vos deux pronostics, R et T du verre nu, la somme R + T.',
    monocouche: 'le tableau des trois configurations avec d, la courbe et ses limites à 0.5 %, votre explication.',
    indices: 'le calcul de R et de l’indice requis, le tableau de n et k, le choix de H et L, votre conclusion.',
    bicouche: 'le tableau de vos cinq essais et la comparaison au verre nu.',
    synthese: 'le tableau des réflexions moyennes, la diminution calculée, votre conclusion.',
    bragg: 'vos réponses à B3.1 et B3.3, le tableau et l’image des quatre courbes.',
    polarisations: 'la courbe S/P, l’angle mesuré et l’angle calculé, la réflexion en lumière naturelle.',
    incidence: 'la courbe S/P avec son seuil, le tableau des bords et des centres, votre explication.',
    cavite: 'vos pronostics, les deux valeurs de T, les spectres superposés, votre explication.',
    largeur: 'le tableau des quatre pics, deux courbes comparées, le réglage retenu.',
    raie: 'au moins deux essais complets, la formule retenue et le spectre avec son repère.',
    bandes: 'les trois moyennes, Qr et votre explication de l’écart avec le maximum.',
    fresnel: 'l’image de A, les moyennes des deux filtres et votre verdict.',
    reglage: 'les trois épaisseurs finales, l’image et les mesures de B, votre premier choix.',
    qualification: 'le résultat sur six tirages, les hypothèses et la capture des deux résultats à 2 nm.',
    decision: 'le graphique, les six essais avec leurs intervalles, votre recommandation.',
};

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
    let mesureLue = false;
    function afficherEtape() {
        const demande = location.hash.slice(1);
        let last;
        try { last = localStorage.getItem('iut2027.etape'); } catch {}
        const cle = parcoursIut2027.has(demande) ? demande :
            (parcoursIut2027.has(last) ? last : 'dioptre');
        const avant = cle === 'dioptre' && !mesureLue && !appState.layers.length;
        document.documentElement.toggleAttribute('data-iut-depart',avant);
        byId('iutAvant').hidden = !avant;
        byId('iutCommencer').onclick = () => {
            mesureLue = true;
            document.documentElement.removeAttribute('data-iut-depart');
            byId('iutAvant').hidden = true;
            byId('iutBanc').click();
            requestAnimationFrame(() => { if (mainChart) mainChart.resize(); });
        };
        const index = [...parcoursIut2027.keys()].indexOf(cle);
        const suivant = links[index+1], prochaine = byId('iutSuivant');
        prochaine.hidden = !suivant;
        if(suivant){
            prochaine.href = suivant.hash;
            prochaine.textContent = 'Suite · ' + suivant.textContent + ' →';
        }
        iutBanc(cle);
        const zoom = byId('iutZoomPic');
        if (!zoom.hidden && cle !== 'largeur' && mainChart && mainChart.scales.x.min === 540 && mainChart.scales.x.max === 560) resetMainChartView();
        zoom.hidden = cle !== 'largeur';
        zoom.onclick = () => {
            const s = appState;
            if (s.mode !== 'spectral' || s.designL0 !== 550 || s.lMin > 540 || s.lMax < 560 || s.incSpecDeg !== 0 || s.designIncDeg !== 0) {
                alert('Pour agrandir le pic, réglez Spectre λ de 430 à 700 nm, λ₀ réf. à 550 nm et les deux angles à 0°.');
                return;
            }
            setMainChartBounds(540,560,0,100);
        };
        const [exercice, aide, page, consigne] = parcoursIut2027.get(cle);
        try { localStorage.setItem('iut2027.etape', cle); } catch {}
        choix.value = cle;
        byId('iutColonnes').hidden = cle !== 'fresnel';
        iutActualiser();
        document.documentElement.dataset.iutEtape = cle;
        document.documentElement.dataset.iutExercice = exercice;
        for (const link of links) {
            if (link.hash === '#' + cle) link.setAttribute('aria-current', 'step');
            else link.removeAttribute('aria-current');
        }
        byId('iutConsigne').textContent = consigne;
        byId('iutGarder').textContent = 'À garder dans Word : ' + iutAGarder[cle];
        byId('iutAides').href = 'aides.html#' + aide;
        byId('iutPage').href = 'tp_couches_minces_iut_2027.pdf#page=' + page;
        byId('iutPage').textContent = 'Énoncé p. ' + page;
        const renvoi = byId('iutSuitePage');
        const titres = {bandes:'Moyennes',fresnel:'Transfert Excel',qualification:'Tableau des essais',decision:'Remise'};
        renvoi.hidden = !titres[cle];
        renvoi.href = 'tp_couches_minces_iut_2027.pdf#page=' + (page+1);
        renvoi.textContent = titres[cle] ? titres[cle]+' p. '+(page+1) : '';
        byId('iutTransfert').hidden = !dest[cle];
        byId('iutCopieManuelle').hidden = true;
        status.textContent = '';
        if (dest[cle]) byId('iutDestination').textContent = '430–700 nm · Collez en Spectres!' + dest[cle][0] + ' sans en-tête.';
        if (appState.uiMode !== 'etudiant' || appState.exercise !== exercice) enterExercise(exercice);
        if (appState.lastCalc && mainChart) {
            if (cle === 'dioptre') updateCursorReadout(cursorIndex);
            const fixe = cle === 'dioptre' && !appState.layers.length && appState.mode === 'spectral';
            mainChart.options.plugins.tooltip.enabled = !fixe;
            mainChart.options.events = fixe ? [] : Chart.defaults.events.slice();
            if (!fixe) mainChart.setActiveElements([]);
            mainChart.update('none');
        }
        if (cle === 'indices') {
            refreshMaterialSelectors(true);
            byId('selMatInspect').value = 'Si';
            updateMaterialInspection();
        }
        if (cle === 'qualification' && !mcRuns.dataset.userTouched && mcRuns.value !== '1000') {
            mcRuns.value = '1000';
            mcRuns.dispatchEvent(new Event('change'));
            delete mcRuns.dataset.userTouched;
        }
    }
    afficherEtape();
    window.addEventListener('hashchange', () => { afficherEtape(); window.scrollTo(0,0); });
});

// L'échelle horizontale s'adapte au nombre de couches. Les flèches désignent
// les voies de mesure, sans représenter la puissance ni l'angle à l'échelle.
function iutActualiser() {
    if (iutActualiser.raf) return;
    iutActualiser.raf = requestAnimationFrame(() => {
        iutActualiser.raf = 0;
        const cle = document.documentElement.dataset.iutEtape;
        const s = appState, info = document.getElementById('iutVigilance');
        if (!cle || !info) return;
        const modele = document.getElementById('iutModeleActif');
        modele.hidden = !['qualification','decision'].includes(cle);
        if (!modele.hidden) {
            const actif = iutModeleFresnel();
            const label = actif ? 'Modèle actif ' + actif : 'Modèle non reconnu. Importez le projet A ou B.';
            if (modele.textContent !== label) modele.textContent = label;
        }
        const messages = [];
        if (['cavite','largeur','raie','bandes','fresnel'].includes(cle) &&
            (s.incSpecDeg !== 0 || s.designIncDeg !== 0))
            messages.push('Vérifiez Spectre λ. Incidence du calcul ' + s.incSpecDeg + '° et θ₀ réf. ' + s.designIncDeg + '°. Pour cette étape, ramenez les deux angles à 0°.');
        if (['cavite','largeur','bandes','fresnel'].includes(cle) && s.designL0 !== 550)
            messages.push('λ₀ réf. vaut ' + s.designL0 + ' nm. Cette activité demande 550 nm.');
        if (cle === 'incidence' && s.designIncDeg !== 0)
            messages.push('Pour garder les épaisseurs de B3, rétablissez θ₀ réf. à 0°. Inclinez le miroir avec l’angle du calcul.');
        if (['bandes','fresnel'].includes(cle) && s.mode === 'spectral' &&
            (s.lMin !== 430 || s.lMax !== 700 || s.lStep !== 0.1))
            messages.push('Graphe de ' + s.lMin + ' à ' + s.lMax + ' nm. Affichez 430–700 nm pour retrouver la plage de la copie Excel.');
        const msg = messages.join(' ');
        if (info.textContent !== msg) info.textContent = msg;
        info.hidden = !msg;
        iutCoupe(s, cle);
    });
}

function iutCoupe(s, cle) {
    const box = document.getElementById('iutTrajet');
    if (!box) return;
    box.hidden = cle === 'indices';
    if (box.hidden) return;
    const angular = s.mode === 'angular';
    const incidence = angular ? Number(s.lastCalc?.x?.[cursorIndex] ?? 0) : s.incSpecDeg;
    const lambda = angular ? s.lAngNm : s.designL0;
    const n = getMediumIndex(s.superstrat, s.designL0, s.customSuperN).r;
    const films = s.layers.map(l => Math.max(0, getPhysicalThicknessNm(l,s.designL0,s.designIncDeg,n) || 0));
    const total = films.reduce((a,b)=>a+b,0);
    const count = films.length;
    // Réserver la place des numéros même pour les couches minces après BFGS.
    const span = Math.min(336, Math.max(Math.min(count*16,336),total*0.52), count*40+90);
    let largeur = films.map(v => total ? span*v/total : span/count);
    if(count && count <= 22) {
        const mini = films.map((v,i)=>i<9 ? 10 : 14);
        const reserve = mini.reduce((a,b)=>a+b,0);
        const surplus = largeur.map((w,i)=>Math.max(0,w-mini[i]));
        const libre = surplus.reduce((a,b)=>a+b,0);
        if(libre>0) largeur=surplus.map((w,i)=>mini[i]+w*(span-reserve)/libre);
    }
    const left = 300-span/2, right=left+span;
    const escape = t => String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const medium = key => escape(String(MAT_SHORT[key] || key).slice(0,12));
    const a=medium(s.superstrat), b=medium(s.substrat);
    const dark='#172f4e',blue='#3640af',green='#007662';
    const words=(x,y,t,c=dark,cls='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" class="${cls}">${t}</text>`;
    const arrow=(x,y,z,w,c)=>`<path d="M${x},${y} L${z},${w}" stroke="${c}" stroke-width="2.1" fill="none"/><path d="M0,0 L-8,-4 L-8,4 Z" transform="translate(${z} ${w}) rotate(${Math.atan2(w-y,z-x)*180/Math.PI})" fill="${c}"/>`;
    const tir = !count && !s.considerBackside && s.superstrat==='BK7' && s.substrat==='Air' &&
       getMediumIndex(s.superstrat,lambda,s.customSuperN).r*Math.sin(incidence*Math.PI/180) >= getMediumIndex(s.substrat,lambda,s.customSubN,s.customSubK).r;
    let art = `<rect x="${right}" y="3" width="122" height="41" rx="3" fill="#dfeaf4"/>`;
    art+=words(right+62,18,b);
    let at = right;
    if (!count) art+=`<path d="M300 3V44" stroke="${dark}" stroke-width="2"/>`;
    films.forEach((v,i)=>{
        const layer=s.layers[i], m=layer.matId;
        const width=largeur[i];
        at-=width;
        const high=m==='ZnS_fresnel', low=m==='YF3_fresnel';
        const code=high?'H':low?'L':(m==='AR_Theorique'?'AR':medium(m));
        const label=high && [2,4].includes(Number(layer.val)) && String(layer.unit).toLowerCase()==='qwot'?layer.val+'H':code;
        const desc='Couche '+(i+1)+' · '+medium(m);
        art+=`<g data-rang="${i}"><title>${desc}</title><rect x="${at}" y="3" height="41" width="${width}" fill="${high?dark:low?'#b2dcd4':'#e0c58e'}" stroke="#fff" stroke-width=".5"/>`;
        if(width>=String(i+1).length*6)art+=words(at+width/2,18,String(i+1),high?'white':dark,'numero');
        if(width>=label.length*7)art+=words(at+width/2,36,label,high?'white':dark,'film');
        if((cle==='reglage' && count===18 && i>=15) || (cle==='cavite' && count===13 && i===6))
            art+=`<path d="M${at},46 h${width}" stroke="#aa520f" stroke-width="3"/>`;
        art+='</g>';
    });
    art+=words(left-98,16,a);
    art+=arrow(left-68,9,left,22,dark)+arrow(left,22,left-68,38,blue)+words(left-83,42,'R',blue);
    art+=tir ? words(right+60,36,'Onde évanescente',green,'film') : arrow(right,24,right+91,34,green)+words(right+104,38,'T',green);
    let note=count?'Lumière →  ·  Couche 1 contre le substrat  ·  Dépôt ←':'Interface nue  ·  Lumière incidente de gauche à droite';
    if(cle==='reglage' && count===18)note='Trait brun sous les couches 16 à 18  ·  Vérifiez les cases Figer';
    if(cle==='cavite' && count===13)note='Trait brun sous la couche 7  ·  Gardez les six couches de chaque côté';
    if(angular)note='Angle au curseur '+Number(incidence.toFixed(2))+'°  ·  Schéma de principe';
    if(s.considerBackside)note='Face arrière incluse dans le calcul  ·  Seule la face avant est dessinée';
    art+=words(300,62,note,dark,'repere');
    box.title='Coupe schématique. Les numéros suivent la table. Les couches fines sont élargies pour rester lisibles. Les flèches identifient les voies. Les angles et puissances se lisent sur le graphe.';
    box.innerHTML=`<svg viewBox="0 0 600 69" role="img" aria-label="De ${a} vers ${b}, ${count} couche(s). Réflexion à gauche. ${tir?'Pas de transmission propagative.':'Transmission à droite.'} ${note}">${art}</svg>`;
}

document.addEventListener('DOMContentLoaded',()=>{
    const box=document.getElementById('iutTrajet'),body=document.getElementById('layersTableBody');
    if(!box || !body)return;
    const choisir=i=>{
        box.querySelector('.actif')?.classList.remove('actif');
        body.querySelector('.iut-selection')?.classList.remove('iut-selection');
        if(i<0)return;
        box.querySelector('[data-rang="'+i+'"]')?.classList.add('actif');
        body.rows[i]?.classList.add('iut-selection');
    };
    box.addEventListener('pointerover',e=>choisir(Number(e.target.closest('[data-rang]')?.dataset.rang??-1)));
    box.addEventListener('pointerleave',()=>choisir(-1));
    for(const ev of ['pointerover','focusin']) body.addEventListener(ev,e=>choisir(e.target.closest('tr')?.sectionRowIndex??-1));
    for(const ev of ['pointerleave','focusout']) body.addEventListener(ev,()=>choisir(-1));
});

// L'essai sur verre nu ne remplace jamais le miroir sauvegardé par le dioptre.
// On garde une copie en mémoire si file:// interdit le stockage de session.
const cleMiroirIut = 'iut2027.miroirB3';
let miroirIut = null;
function iutMiroirValide(layers) {
    const ref = parseStackFormula('(HL)^6 H');
    return layers?.length === 13 && ref.every((r,i) => {
        const l = layers[i];
        return l.matId === r.matId && Math.abs(getPhysicalThicknessNm(l,550,0,1)-getPhysicalThicknessNm(r,550,0,1))<0.051;
    });
}
function iutBanc(cle) {
    const commande = document.getElementById('iutBanc');
    const message = document.getElementById('iutEtatBanc');
    const textes = {dioptre:'Préparer le verre nu',polarisations:'Isoler le verre nu',incidence:'Reprendre le miroir',cavite:'Reprendre le miroir à incidence normale'};
    commande.hidden = !textes[cle];
    commande.textContent = textes[cle] || '';
    message.textContent = '';
    commande.onclick = () => {
        const etat = captureProject();
        const cavite = cle === 'cavite';
        const verre = cle !== 'incidence' && !cavite;
        const structure = etat.state.layers;
        let info = '';
        if (cle === 'polarisations' && structure.length) {
            if (!iutMiroirValide(structure) || etat.state.designL0!==550 || etat.state.designIncDeg!==0) {
                message.textContent = 'Le montage reste intact. Revenez en B3 et vérifiez le miroir (HL)^6 H, λ₀ réf. à 550 nm et θ₀ réf. à 0° avant de l’isoler.';
                return;
            }
            miroirIut = structure;
            try { sessionStorage.setItem(cleMiroirIut,JSON.stringify(structure)); } catch {}
            info = 'Miroir de B3 conservé dans cet onglet. ';
        }
        if (!verre && !cavite) {
            if (!miroirIut) try { miroirIut = JSON.parse(sessionStorage.getItem(cleMiroirIut)); } catch {}
            if (!iutMiroirValide(miroirIut)) {
                message.textContent = 'Aucun miroir conservé. Reprenez B3, appliquez (HL)^6 H, puis revenez en B5.';
                return;
            }
        }
        const dejaMiroir = cavite && etat.state.designL0 === 550 && etat.state.designIncDeg === 0 && iutMiroirValide(structure);
        if (structure.length && !dejaMiroir && cle !== 'polarisations' &&
            !confirm('Remplacer le montage actif par '+(verre?'le verre nu':'le miroir de B3')+' ? Pour garder le montage, annulez et utilisez « Exporter mon travail ».')) return;
        Object.assign(etat.state, {layers:verre ? [] : cavite ? parseStackFormula('(HL)^6 H') : miroirIut, superstrat:'Air', substrat:'BK7', considerBackside:false,
            fresnelPreset:false,designL0:550,designIncDeg:0,incSpecDeg:0,lMin:cavite?430:350,lMax:cavite?700:850,lAngNm:550,aMin:0,aMax:80,mode:'spectral'});
        appState.lStep = 0.1;
        applyProject(etat);
        const id=k=>document.getElementById(k);
        for (const q of ['R','T','A']) {
            const visible = cavite ? q==='T' : q==='R' || q==='T' && cle==='dioptre';
            if (!!appState['show'+q] !== visible) id('btnToggle'+q).click();
        }
        for(const q of ['S','P','Avg']) {
            const cb=id('chkShow'+q);
            cb.checked=q==='Avg';
            cb.dispatchEvent(new Event('change'));
        }
        if(id('chkYReference').checked)id('chkYReference').click();
        if(appState.savedMemories.length)id('btnClearMemories').click();
        updateCharts();
        scheduleProjectSave();
        if (cle === 'dioptre') {
            commande.textContent = 'Rétablir le verre nu';
            document.getElementById('iutConsigne').textContent = 'À 550 nm, gardez R et T pour comparer le premier film.';
        }
        resetMainChartView();
        if (cavite) {
            message.textContent = '13 couches à 0°. Mémorisez la transmission avant de modifier la couche 7.';
            return;
        }
        message.textContent=info+(verre?'Verre nu à 0°. '+(cle==='dioptre'?'Lisez R et T sous le graphe.':'Passez en mode Angle θ.'):'Miroir de B3 repris à 0°. Replacez le seuil à 90 %.');
    };
}
