#!/usr/bin/env python3
"""Génère les 8 schémas et croquis pédagogiques de l'énoncé IUT 2027.

Conventions et références :
  - Macleod (Thin-Film Optical Filters) : ordre substrat → air, sauts de phase aux interfaces,
    couches quart d'onde (d_H < d_L), spectres de Bragg et Fabry-Pérot, tolérances Monte-Carlo.
  - Hecht (Optics) & Born & Wolf (Principles of Optics) : plan d'incidence, polarisations S (TE)
    et P (TM), angle limite et rayon rasant en réflexion totale, interférence à ondes multiples.
  - GUM (JCGM 100) & Wilson : loi normale (écart-type σ = Δd/2), intervalle de confiance à 95 %
    autour du rendement estimé p̂.
"""

from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Arc, Circle, Rectangle

OUT = Path(__file__).resolve().parent / "figures"
OUT.mkdir(parents=True, exist_ok=True)

# Charte graphique cohérente avec enonce.html
INDIGO = "#252667"
INDIGO_SOFT = "#dde1f5"
GREEN = "#085c4b"
GREEN_SOFT = "#dff1eb"
SLATE = "#334155"
MUTED = "#475569"
RULE = "#94a3b8"
BROWN = "#9a3412"
RED = "#991b1b"
AMBER = "#92400e"
BK7_BG = "#dce5f2"
AIR_BG = "#f5f7fb"

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "mathtext.fontset": "dejavusans",
    "figure.facecolor": "white",
    "axes.facecolor": "white",
    "savefig.facecolor": "white",
    "savefig.dpi": 300,
})


def _arrow(ax, p1, p2, color=INDIGO, lw=1.8, style="-|>", ls="-", mut=12, zorder=4):
    ax.add_patch(FancyArrowPatch(
        p1, p2, arrowstyle=style, mutation_scale=mut,
        lw=lw, linestyle=ls, color=color, zorder=zorder
    ))


# ==============================================================================
# 1. schema-empilement.png (Macleod ch. 2, fig. 2.4)
# ==============================================================================
def gen_schema_empilement():
    fig, ax = plt.subplots(figsize=(8.8, 2.65))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 3.0)
    ax.axis("off")

    y0, h = 0.95, 1.05
    # Blocs : Substrat BK7, 1(H), 2(L), 3(H), 4(L), Air (avec d_H < d_L réaliste)
    blocs = [
        (0.55, 1.85, BK7_BG, "#17243b", "Substrat\nBK7\n(n ≈ 1.52)", 10.5),
        (2.44, 0.56, INDIGO, "white", "1\nH", 10.5),
        (3.04, 0.92, "#9bd2c1", "#0f3d33", "2\nL", 10.5),
        (4.00, 0.56, INDIGO, "white", "3\nH", 10.5),
        (4.60, 0.92, "#9bd2c1", "#0f3d33", "4\nL", 10.5),
        (5.56, 2.25, AIR_BG, "#17243b", "Air\n(n = 1.00)", 10.5),
    ]
    for x, w, fc, tc, lbl, fs in blocs:
        rect = Rectangle((x, y0), w, h, facecolor=fc, edgecolor="#cbd5e1" if fc == AIR_BG else fc, lw=0.8)
        ax.add_patch(rect)
        ax.text(x + w / 2, y0 + h / 2, lbl, ha="center", va="center", color=tc, fontsize=fs, fontweight="bold")

    # Cotations d_H et d_L
    _arrow(ax, (2.44, 2.20), (3.00, 2.20), color=INDIGO, lw=1.4, style="<->", mut=9)
    ax.text(2.72, 2.34, r"$d_H$", ha="center", va="bottom", color=INDIGO, fontsize=10.5, fontweight="bold")

    _arrow(ax, (3.04, 2.20), (3.96, 2.20), color=GREEN, lw=1.4, style="<->", mut=9)
    ax.text(3.50, 2.34, r"$d_L$", ha="center", va="bottom", color=GREEN, fontsize=10.5, fontweight="bold")

    ax.text(3.98, 2.74, r"Pour 1 QWOT : $n_H > n_L \Rightarrow d_H < d_L$",
            ha="center", va="center", color=MUTED, fontsize=9.2)

    # Lumière incidente (depuis l'air vers les couches)
    _arrow(ax, (7.75, 2.35), (5.75, 2.35), color="#0f172a", lw=1.8, mut=12)
    ax.text(6.75, 2.52, "Lumière incidente\n(depuis l’air)", ha="center", va="bottom",
            color="#0f172a", fontsize=9.5, fontweight="bold")

    # Ordre de dépôt et de saisie
    _arrow(ax, (2.44, 0.62), (5.52, 0.62), color=GREEN, lw=2.0, mut=13)
    ax.text(3.98, 0.34, "Ordre de dépôt et de saisie (1 → 4, substrat → air)",
            ha="center", va="center", color=GREEN, fontsize=9.8, fontweight="bold")

    fig.savefig(OUT / "schema-empilement.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 2. schema-spectres.png (Macleod ch. 6-7 : TMM réel schématique)
# ==============================================================================
def _tmm_bragg_and_fp():
    # Calcul exact 1D en incidence normale avec nH=2.35, nL=1.47, nSub=1.52 autour de 600 nm
    def r_t(lams, layers):
        n0, ns = 1.0, 1.52
        R, T = [], []
        for lam in lams:
            M = np.eye(2, dtype=complex)
            for n, d in layers:
                delta = 2 * np.pi * n * d / lam
                c, s = np.cos(delta), np.sin(delta)
                M = M @ np.array([[c, 1j * s / n], [1j * n * s, c]], dtype=complex)
            num = n0 * M[0, 0] + n0 * ns * M[0, 1] - M[1, 0] - ns * M[1, 1]
            den = n0 * M[0, 0] + n0 * ns * M[0, 1] + M[1, 0] + ns * M[1, 1]
            r = num / den
            R.append(100.0 * abs(r) ** 2)
            T.append(100.0 - R[-1])
        return np.array(R), np.array(T)

    l0 = 600.0
    nH, nL = 2.35, 1.47
    dH, dL = l0 / (4 * nH), l0 / (4 * nL)
    bragg = [(nH, dH), (nL, dL)] * 5 + [(nH, dH)]
    l_bragg = np.linspace(440, 760, 800)
    R_bragg, _ = r_t(l_bragg, bragg)

    # Fabry-Perot centré à 600 nm avec légère perte fictive pour T_max ≈ 85 % (illustratif)
    fp = [(nH, dH), (nL, dL)] * 3 + [(nH, 2 * dH)] + [(nL, dL), (nH, dH)] * 3
    l_fp = np.linspace(575, 625, 800)
    _, T_fp = r_t(l_fp, fp)
    T_fp = T_fp * 0.88  # sommet illustratif ~84 % comme sur la figure pédagogique
    return l_bragg, R_bragg, l_fp, T_fp


def _bords_bande(lb, Rb, centre, seuil):
    """Interpole les deux bords de la bande continue R ≥ seuil autour du centre."""
    i = int(np.argmin(np.abs(lb - centre)))
    gauche = np.flatnonzero(Rb[:i] < seuil)
    droite = np.flatnonzero(Rb[i + 1:] < seuil)
    if Rb[i] < seuil or not gauche.size or not droite.size:
        raise ValueError("La grille doit couvrir les deux flancs de la bande d’arrêt.")
    a, b = gauche[-1], i + 1 + droite[0]
    # np.interp attend des réflectances croissantes sur chacun des deux flancs.
    return (
        np.interp(seuil, Rb[[a, a + 1]], lb[[a, a + 1]]),
        np.interp(seuil, Rb[[b, b - 1]], lb[[b, b - 1]]),
    )


def gen_schema_spectres():
    lb, Rb, lf, Tf = _tmm_bragg_and_fp()
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.6, 3.75))

    # --- Panneau gauche : Miroir de Bragg (seuil 90 %) ---
    ax1.plot(lb, Rb, color=INDIGO, lw=2.3, zorder=3)
    ax1.axhline(90, color=SLATE, ls="--", lw=1.2, zorder=2)
    l1, l2 = _bords_bande(lb, Rb, centre=600, seuil=90)
    lc = 0.5 * (l1 + l2)
    ax1.text(lc, 86, "Seuil fixe de 90 %", ha="center", va="top", color=SLATE, fontsize=8.8, fontweight="bold")
    ax1.axvspan(l1, l2, color=INDIGO_SOFT, alpha=0.55, zorder=1)
    ax1.plot([l1, l2], [90, 90], "o", color=INDIGO, ms=5.5, zorder=4)
    ax1.plot([l1, l1], [0, 90], ":", color=INDIGO, lw=1.2)
    ax1.plot([l2, l2], [0, 90], ":", color=INDIGO, lw=1.2)
    ax1.annotate("", xy=(l1, 56), xytext=(l2, 56), arrowprops=dict(arrowstyle="<->", color=INDIGO, lw=1.5))
    ax1.text(lc, 45, "Largeur de bande\n" + r"($\lambda_2 - \lambda_1$)", ha="center", va="center",
             color=INDIGO, fontsize=9.0, fontweight="bold",
             bbox=dict(boxstyle="round,pad=0.2", fc="white", ec="none", alpha=0.85))
    ax1.text(l1 - 4, 8, r"$\lambda_1$", ha="right", color=INDIGO, fontsize=9.2, fontweight="bold")
    ax1.text(l2 + 4, 8, r"$\lambda_2$", ha="left", color=INDIGO, fontsize=9.2, fontweight="bold")
    ax1.text(600, 14, "Lobes\nsecondaires", ha="center", color=MUTED, fontsize=8.0)
    ax1.annotate("", xy=(477, 29), xytext=(550, 18), arrowprops=dict(arrowstyle="->", color=MUTED, lw=0.9))

    ax1.set_title("Bande d’arrêt · seuil fixe à 90 %", color=INDIGO, fontsize=11, fontweight="bold", pad=8)
    ax1.set_xlabel("Longueur d’onde λ (nm)", fontsize=9.5)
    ax1.set_ylabel("Facteur de réflexion R (%)", fontsize=9.5)
    ax1.set_xlim(440, 760)
    ax1.set_ylim(0, 105)
    ax1.grid(axis="y", color="#e2e8f0", lw=0.7)
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)

    # --- Panneau droit : Passe-bande (mi-hauteur) ---
    tmax = float(np.max(Tf))
    lmax = float(lf[np.argmax(Tf)])
    half = tmax / 2.0
    idx_fwhm = np.where(Tf >= half)[0]
    f1, f2 = lf[idx_fwhm[0]], lf[idx_fwhm[-1]]
    fc = 0.5 * (f1 + f2)

    ax2.plot(lf, Tf, color=GREEN, lw=2.3, zorder=3)
    ax2.axhline(half, color=SLATE, ls="--", lw=1.2, zorder=2)
    ax2.plot([lmax], [tmax], "o", color=GREEN, ms=5.5, zorder=4)
    ax2.text(lmax + 2.2, tmax + 2.5, r"$T_{\max}$", color=GREEN, fontsize=9.5, fontweight="bold")
    ax2.text(624, half + 2.5, r"$T_{\max}/2$", ha="right", color=SLATE, fontsize=9.0, fontweight="bold")

    ax2.plot([f1, f2], [half, half], "o", color=GREEN, ms=5.5, zorder=4)
    ax2.plot([f1, f1], [0, half], ":", color=GREEN, lw=1.2)
    ax2.plot([f2, f2], [0, half], ":", color=GREEN, lw=1.2)
    ax2.plot([fc, fc], [0, half], "--", color=RULE, lw=1.0)
    ax2.annotate("", xy=(f1, 24), xytext=(f2, 24), arrowprops=dict(arrowstyle="<->", color=GREEN, lw=1.5))
    ax2.text(fc, 13, r"$\lambda_2 - \lambda_1$", ha="center", va="center", color=GREEN, fontsize=9.5, fontweight="bold")
    ax2.text(f1 - 1.2, 6, r"$\lambda_1$", ha="right", color=GREEN, fontsize=9.2, fontweight="bold")
    ax2.text(f2 + 1.2, 6, r"$\lambda_2$", ha="left", color=GREEN, fontsize=9.2, fontweight="bold")
    ax2.text(fc, 3.0, r"$\lambda_{\mathrm{centre}}$", ha="center", va="bottom", color=MUTED, fontsize=8.5)

    ax2.set_title("Pic de transmission · mi-hauteur", color=GREEN, fontsize=11, fontweight="bold", pad=8)
    ax2.set_xlabel("Longueur d’onde λ (nm)", fontsize=9.5)
    ax2.set_ylabel("Transmission T (%)", fontsize=9.5)
    ax2.set_xlim(575, 625)
    ax2.set_ylim(0, 105)
    ax2.grid(axis="y", color="#e2e8f0", lw=0.7)
    ax2.spines["top"].set_visible(False)
    ax2.spines["right"].set_visible(False)

    fig.tight_layout(w_pad=2.2)
    fig.savefig(OUT / "schema-spectres.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 3. croquis-dioptre.png (Hecht ch. 4 fig. 4.39-4.50 ; Born & Wolf §1.5)
# ==============================================================================
def gen_croquis_dioptre():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.0, 3.35))

    # --- Panneau gauche : Air -> BK7 (3 rayons + S et P sur le rayon incident) ---
    ax1.set_xlim(-2.2, 2.2)
    ax1.set_ylim(-1.45, 1.55)
    ax1.axis("off")

    ax1.add_patch(Rectangle((-2.15, 0.0), 4.3, 1.35, facecolor=AIR_BG, edgecolor="none"))
    ax1.add_patch(Rectangle((-2.15, -1.35), 4.3, 1.35, facecolor=BK7_BG, edgecolor="none"))
    ax1.plot([-2.15, 2.15], [0, 0], color=SLATE, lw=1.6)
    ax1.plot([0, 0], [-1.25, 1.28], "--", color=MUTED, lw=1.2)
    ax1.text(0.08, 1.18, "normale", color=MUTED, fontsize=8.8, va="center")

    ax1.text(-2.02, 1.15, r"Air ($n_1 = 1{,}00$)", color="#17243b", fontsize=9.5, fontweight="bold")
    ax1.text(-2.02, -1.20, r"BK7 ($n_2 \approx 1{,}52$)", color="#17243b", fontsize=9.5, fontweight="bold")
    ax1.text(2.08, -1.20, r"Plan du dessin = plan d’incidence ($n_1 < n_2$)",
             ha="right", color=MUTED, fontsize=7.9, style="italic",
             bbox=dict(boxstyle="round,pad=0.12", fc=BK7_BG, ec="none", alpha=0.9))

    # Angles réels : theta_i = 50 deg, theta_r = 50 deg, theta_t = arcsin(sin50/1.52) = 30.28 deg
    ti = np.deg2rad(50)
    tt = np.arcsin(np.sin(ti) / 1.52)
    L_in, L_out = 1.65, 1.30
    pi = (-L_in * np.sin(ti), L_in * np.cos(ti))
    pr = (L_out * np.sin(ti), L_out * np.cos(ti))
    pt = (1.18 * np.sin(tt), -1.18 * np.cos(tt))

    _arrow(ax1, pi, (0, 0), color=INDIGO, lw=2.1, mut=13)
    _arrow(ax1, (0, 0), pr, color=INDIGO, lw=1.6, ls="-", mut=11)
    _arrow(ax1, (0, 0), pt, color=INDIGO, lw=1.8, ls="-", mut=12)

    # Arcs des angles
    ax1.add_patch(Arc((0, 0), 0.72, 0.72, angle=0, theta1=90, theta2=90 + 50, color=SLATE, lw=1.1))
    ax1.text(-0.22, 0.42, r"$\theta_i$", color=SLATE, fontsize=9.5, fontweight="bold")
    ax1.add_patch(Arc((0, 0), 0.62, 0.62, angle=0, theta1=40, theta2=90, color=SLATE, lw=1.0))
    ax1.text(0.19, 0.38, r"$\theta_r$", color=SLATE, fontsize=9.0)
    ax1.add_patch(Arc((0, 0), 0.78, 0.78, angle=0, theta1=270, theta2=270 + np.rad2deg(tt), color=SLATE, lw=1.1))
    ax1.text(0.32, -0.56, r"$\theta_t < \theta_i$", color=SLATE, fontsize=8.8)

    # Polarisation S (TE) hors du plan et P (TM) dans le plan, bien dégagées des rayons
    s_pos = (0.68 * pi[0], 0.68 * pi[1])
    ax1.add_patch(Circle(s_pos, 0.095, facecolor="white", edgecolor=INDIGO, lw=1.7, zorder=6))
    ax1.plot(s_pos[0], s_pos[1], "o", color=INDIGO, ms=3.2, zorder=7)
    ax1.text(s_pos[0] + 0.16, s_pos[1] + 0.22, r"$E_S$ (TE) $\perp$ plan", ha="left", va="bottom",
             color=INDIGO, fontsize=8.7, fontweight="bold")

    p_mid = (0.42 * pi[0], 0.42 * pi[1])
    # Vecteur unitaire perpendiculaire au rayon incident dans le plan
    u_perp = np.array([np.cos(ti), np.sin(ti)]) * 0.25
    _arrow(ax1, tuple(np.array(p_mid) - u_perp), tuple(np.array(p_mid) + u_perp),
           color=GREEN, lw=1.7, style="<->", mut=9, zorder=6)
    ax1.text(p_mid[0] - 0.30, p_mid[1] - 0.23, r"$E_P$ (TM) $\in$ plan", ha="right", va="top",
             color=GREEN, fontsize=8.7, fontweight="bold")

    ax1.text(pr[0] - 0.05, pr[1] + 0.06, "réfléchi", color=MUTED, fontsize=8.3, ha="center")
    ax1.text(pt[0] + 0.08, pt[1] + 0.08, "réfracté", color=MUTED, fontsize=8.3, ha="left")
    ax1.set_title("Dioptre Air → BK7 : polarisations S et P", color=INDIGO, fontsize=11, fontweight="bold", loc="left", pad=6)

    # --- Panneau droit : Réflexion totale (BK7 -> Air, n1 > n2) ---
    ax2.set_xlim(-2.2, 2.2)
    ax2.set_ylim(-1.45, 1.55)
    ax2.axis("off")

    ax2.add_patch(Rectangle((-2.15, 0.0), 4.3, 1.35, facecolor=BK7_BG, edgecolor="none"))
    ax2.add_patch(Rectangle((-2.15, -1.35), 4.3, 1.35, facecolor=AIR_BG, edgecolor="none"))
    ax2.plot([-2.15, 2.15], [0, 0], color=SLATE, lw=1.6)
    ax2.plot([0, 0], [-1.25, 1.28], "--", color=MUTED, lw=1.2)
    ax2.text(0.08, 1.18, "normale", color=MUTED, fontsize=8.8, va="center")

    ax2.text(-2.02, 1.15, r"BK7 ($n_1 \approx 1{,}52$)", color="#17243b", fontsize=9.5, fontweight="bold")
    ax2.text(-2.02, -1.20, r"Air ($n_2 = 1{,}00$)", color="#17243b", fontsize=9.5, fontweight="bold")

    # Rayon limite en gris pointillé (~41.19 deg) + rayon rasant à 90 deg
    t_lim = np.arcsin(1.0 / 1.52)
    p_lim = (-1.38 * np.sin(t_lim), 1.38 * np.cos(t_lim))
    _arrow(ax2, p_lim, (0, 0), color=MUTED, lw=1.3, ls="--", mut=10)
    _arrow(ax2, (0, 0), (1.75, 0.03), color=MUTED, lw=1.4, ls="--", mut=10)
    ax2.text(p_lim[0] + 0.08, p_lim[1] + 0.05, r"$\theta = \theta_{\mathrm{limite}}$", color=MUTED, fontsize=8.3, ha="left")
    ax2.text(1.42, -0.17, "rayon rasant (90°)", color=MUTED, fontsize=8.2, ha="center")

    # Rayon incident > theta_limite (58 deg) et réflexion totale
    t_sup = np.deg2rad(58)
    p_sup_i = (-1.65 * np.sin(t_sup), 1.65 * np.cos(t_sup))
    p_sup_r = (1.65 * np.sin(t_sup), 1.65 * np.cos(t_sup))
    _arrow(ax2, p_sup_i, (0, 0), color=INDIGO, lw=2.2, mut=13)
    _arrow(ax2, (0, 0), p_sup_r, color=INDIGO, lw=2.2, mut=13)
    ax2.add_patch(Arc((0, 0), 0.78, 0.78, angle=0, theta1=90, theta2=90 + 58, color=INDIGO, lw=1.2))
    ax2.text(-1.12, 0.22, r"$\theta > \theta_{\mathrm{limite}}$", color=INDIGO, fontsize=9.0, fontweight="bold", ha="right")

    ax2.text(1.06, -0.57, "Onde évanescente", ha="center",
             color=INDIGO, fontsize=9.0, fontweight="bold")
    ax2.text(1.06, -0.83, r"$R = 100\,\%$, $T = 0$", ha="center",
             color=INDIGO, fontsize=9.0, fontweight="bold")
    ax2.text(1.06, -1.13, r"$\sin\theta_{\mathrm{limite}} = n_{\mathrm{air}} / n_{\mathrm{BK7}}$", ha="center",
             color=MUTED, fontsize=8.6)
    ax2.set_title(r"Réflexion totale ($n_1 > n_2$)", color=INDIGO, fontsize=11, fontweight="bold", loc="left", pad=6)

    fig.tight_layout(w_pad=1.6)
    fig.savefig(OUT / "croquis-dioptre.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 4. croquis-quart-onde.png (Macleod §3.1 fig. 3.1 ; Hecht §9.7.1 fig. 9.31)
# ==============================================================================
def gen_croquis_quart_onde():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.2, 3.35), gridspec_kw={"width_ratios": [1.15, 1.0]})

    # --- Panneau gauche : géométrie + sauts de phase aux deux interfaces ---
    ax1.set_xlim(0, 10)
    ax1.set_ylim(0, 4.6)
    ax1.axis("off")

    ax1.add_patch(Rectangle((0.2, 2.75), 9.6, 1.45, facecolor=AIR_BG, edgecolor="none"))
    ax1.add_patch(Rectangle((0.2, 1.35), 9.6, 1.40, facecolor=GREEN_SOFT, edgecolor="none"))
    ax1.add_patch(Rectangle((0.2, 0.25), 9.6, 1.10, facecolor=BK7_BG, edgecolor="none"))
    ax1.plot([0.2, 9.8], [2.75, 2.75], color=SLATE, lw=1.4)
    ax1.plot([0.2, 9.8], [1.35, 1.35], color=SLATE, lw=1.4)

    ax1.text(0.42, 3.55, r"Air ($n_0 = 1{,}00$)", color="#17243b", fontsize=9.3, fontweight="bold")
    ax1.text(0.42, 2.05, "Couche\n" + r"$n_1 \approx 1{,}225$", color=GREEN, fontsize=9.2, fontweight="bold", va="center")
    ax1.text(0.42, 0.78, r"Substrat BK7 ($n_s \approx 1{,}52$)", color="#17243b", fontsize=9.3, fontweight="bold")

    # Rayons (vue éclatée quasi-normale, réfraction respectée dans n1)
    x_hit = 3.25
    _arrow(ax1, (2.45, 4.10), (x_hit, 2.75), color=SLATE, lw=1.9, mut=11)
    _arrow(ax1, (x_hit, 2.75), (4.05, 4.10), color=INDIGO, lw=2.0, mut=11)
    ax1.text(4.12, 4.12, r"$E_1$", color=INDIGO, fontsize=10.5, fontweight="bold", ha="left", va="center")

    x_bot = 3.60
    x_top2 = 3.95
    _arrow(ax1, (x_hit, 2.75), (x_bot, 1.35), color=BROWN, lw=1.8, mut=10)
    _arrow(ax1, (x_bot, 1.35), (x_top2, 2.75), color=BROWN, lw=1.8, mut=10)
    _arrow(ax1, (x_top2, 2.75), (4.75, 4.10), color=BROWN, lw=2.0, mut=11)
    ax1.text(4.82, 4.12, r"$E_2$", color=BROWN, fontsize=10.5, fontweight="bold", ha="left", va="center")

    # Annotations des sauts de phase aux interfaces + chemin optique
    ax1.plot([x_hit], [2.75], "o", color=INDIGO, ms=5, zorder=6)
    ax1.plot([x_bot], [1.35], "o", color=BROWN, ms=5, zorder=6)
    ax1.text(5.45, 3.00, r"Interface 1 ($n_0 < n_1$) : saut $\pi$", color=INDIGO, fontsize=8.6, fontweight="bold")
    ax1.text(5.45, 1.00, r"Interface 2 ($n_1 < n_s$) : saut $\pi$", color=BROWN, fontsize=8.6, fontweight="bold")

    _arrow(ax1, (8.65, 1.38), (8.65, 2.72), color=GREEN, lw=1.5, style="<->", mut=9)
    ax1.text(8.92, 2.05, r"$d$", color=GREEN, fontsize=10, fontweight="bold", va="center")
    ax1.text(6.15, 2.20, r"$n_1 d = \lambda_0/4$", color=GREEN, fontsize=9.6, fontweight="bold", ha="center")
    ax1.text(6.15, 1.72, r"Aller-retour : $2n_1 d = \lambda_0/2 \Rightarrow \Delta\phi_{\mathrm{prop}} = \pi$",
             color=SLATE, fontsize=8.4, ha="center")

    ax1.set_title("Deux réflexions en incidence normale (vue éclatée)", color=INDIGO, fontsize=10.6, fontweight="bold", loc="left", pad=6)

    # --- Panneau droit : opposition de phase à amplitudes égales ---
    ax2.set_xlim(0, 4.15)
    ax2.set_ylim(-1.95, 1.85)
    ax2.axis("off")

    t = np.linspace(0.25, 3.85, 500)
    omega = 2 * np.pi / 1.80
    e1 = 0.72 * np.sin(omega * (t - 0.25))
    e2 = -0.72 * np.sin(omega * (t - 0.25))

    ax2.plot([0.15, 4.0], [0, 0], color=RULE, lw=1.1)
    ax2.plot(t, e1, color=INDIGO, lw=2.1, label=r"$E_1$")
    ax2.plot(t, e2, color=BROWN, lw=2.1, ls="--", label=r"$E_2$")

    ax2.text(0.45, 1.02, r"$E_1$", color=INDIGO, fontsize=10.5, fontweight="bold")
    ax2.text(0.95, 1.02, r"$E_2$", color=BROWN, fontsize=10.5, fontweight="bold")
    ax2.text(2.45, 1.02, r"Condition idéale : $|E_1| \approx |E_2|$", color=MUTED, fontsize=8.5)

    # Flèche de déphasage Delta phi = pi entre crêtes (t=0.70 et t=1.60)
    t_pk1, t_pk2 = 0.70, 1.60
    ax2.plot([t_pk1, t_pk1], [0.72, 1.48], ":", color=SLATE, lw=0.9)
    ax2.plot([t_pk2, t_pk2], [0.72, 1.48], ":", color=SLATE, lw=0.9)
    _arrow(ax2, (t_pk1, 1.38), (t_pk2, 1.38), color=SLATE, lw=1.3, style="<->", mut=8)
    ax2.text(0.5 * (t_pk1 + t_pk2), 1.46, r"$\Delta\phi = \pi$", ha="center", va="bottom",
             color=SLATE, fontsize=9.0, fontweight="bold")

    ax2.text(3.92, -0.95, "temps", ha="right", va="top", color=MUTED, fontsize=9.0)
    ax2.text(0.18, -1.35, "Même saut π aux deux interfaces ($n_0 < n_1 < n_s$) :", color=SLATE, fontsize=8.8)
    ax2.text(0.18, -1.72, r"seul l’aller-retour ($\pi$) décale $E_2 \Rightarrow E_1 + E_2 \approx 0$.",
             color=INDIGO, fontsize=8.8, fontweight="bold")

    ax2.set_title(r"Déphasage à $\lambda_0$ (modèle à 2 ondes)", color=INDIGO, fontsize=10.6, fontweight="bold", loc="left", pad=6)

    fig.tight_layout(w_pad=1.6)
    fig.savefig(OUT / "croquis-quart-onde.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 5. croquis-fabry-perot.png (Hecht §9.6 ; Saleh & Teich §9.1 ; Macleod ch. 7)
# ==============================================================================
def gen_croquis_fabry_perot():
    fig, ax = plt.subplots(figsize=(9.8, 3.0))
    ax.set_xlim(0, 10)
    ax.set_ylim(-0.35, 3.70)
    ax.axis("off")

    x1, x2 = 2.65, 6.55
    yb, yt = 0.55, 2.55

    # Cavité
    ax.add_patch(Rectangle((x1, yb), x2 - x1, yt - yb, facecolor=GREEN_SOFT, edgecolor="none"))
    # Miroirs multicouches symboliques (Miroir 1 et Miroir 2)
    for xm in (x1 - 0.18, x2):
        for k, fc in enumerate([INDIGO, "#c7d2fe", INDIGO]):
            ax.add_patch(Rectangle((xm + k * 0.06, yb), 0.06, yt - yb, facecolor=fc, alpha=0.82, edgecolor="none"))

    ax.text(x1 - 0.09, yt + 0.14, "Miroir 1\n" + r"$(HL)^n$", ha="center", va="bottom",
            color=INDIGO, fontsize=8.8, fontweight="bold")
    ax.text(x2 + 0.09, yt + 0.14, "Miroir 2\n" + r"$(LH)^n$", ha="center", va="bottom",
            color=INDIGO, fontsize=8.8, fontweight="bold")

    # Trajets à ondes multiples (3 rayons transmis d'intensité décroissante + 1 réfléchi)
    y_in = 2.34
    y_hit1 = 2.24
    slope = -0.075  # pente douce pour que les 2 allers-retours restent bien à l'intérieur des miroirs

    y_hit2 = y_hit1 + slope * (x2 - x1)
    y_hit3 = y_hit2 + slope * (x2 - x1)
    y_hit4 = y_hit3 + slope * (x2 - x1)
    y_hit5 = y_hit4 + slope * (x2 - x1)
    y_hit6 = y_hit5 + slope * (x2 - x1)

    # Onde incidente + réfléchi entrée
    _arrow(ax, (0.65, y_in), (x1 - 0.18, y_hit1), color=SLATE, lw=2.1, mut=12)
    _arrow(ax, (x1 - 0.18, y_hit1), (1.15, 1.98), color=RULE, lw=1.2, ls="--", mut=9)
    ax.text(1.35, 2.42, "Onde incidente", color=SLATE, fontsize=9.2, fontweight="bold", ha="center")

    # Traversée directe -> t1
    _arrow(ax, (x1, y_hit1), (x2, y_hit2), color=INDIGO, lw=2.1, mut=11)
    _arrow(ax, (x2 + 0.18, y_hit2), (8.95, y_hit2 - 0.18), color=INDIGO, lw=2.1, mut=12)
    ax.text(9.05, y_hit2 - 0.18, r"$t_1$ (directe)", color=INDIGO, fontsize=9.0, fontweight="bold", va="center")

    # Aller-retour 1 -> t2
    _arrow(ax, (x2, y_hit2), (x1, y_hit3), color=BROWN, lw=1.55, ls="--", mut=9)
    _arrow(ax, (x1, y_hit3), (x2, y_hit4), color=BROWN, lw=1.55, ls="--", mut=9)
    _arrow(ax, (x2 + 0.18, y_hit4), (8.95, y_hit4 - 0.18), color=BROWN, lw=1.65, ls="--", mut=11)
    ax.text(9.05, y_hit4 - 0.18, r"$t_2$ (1 aller-retour)", color=BROWN, fontsize=8.8, fontweight="bold", va="center")

    # Aller-retour 2 -> t3
    _arrow(ax, (x2, y_hit4), (x1, y_hit5), color=AMBER, lw=1.15, ls=":", mut=8)
    _arrow(ax, (x1, y_hit5), (x2, y_hit6), color=AMBER, lw=1.15, ls=":", mut=8)
    _arrow(ax, (x2 + 0.18, y_hit6), (8.95, y_hit6 - 0.18), color=AMBER, lw=1.25, ls=":", mut=10)
    ax.text(9.05, y_hit6 - 0.18, r"$t_3$ (2 allers-retours)", color=AMBER, fontsize=8.6, fontweight="bold", va="center")

    ax.text(0.5 * (x1 + x2), 2.36, r"Cavité ($n_{\mathrm{cav}}, d_{\mathrm{cav}}$)", ha="center",
            color=GREEN, fontsize=10.0, fontweight="bold")

    # Cote d_cav et condition de résonance
    _arrow(ax, (x1, 0.30), (x2, 0.30), color=GREEN, lw=1.6, style="<->", mut=10)
    ax.text(0.5 * (x1 + x2), 0.12, r"$d_{\mathrm{cav}}$", ha="center", va="top",
            color=GREEN, fontsize=10.0, fontweight="bold")
    ax.text(5.0, -0.22,
            r"Résonance : $2 n_{\mathrm{cav}} d_{\mathrm{cav}} = m\lambda_0$ ($\Delta\phi_{\mathrm{AR}} = 2m\pi$) — interférences à ondes multiples ($t_1 + t_2 + t_3 + \dots$)",
            ha="center", va="center", color=SLATE, fontsize=8.8, fontweight="bold")

    ax.text(0.45, 3.45, "Allers-retours dans une cavité de Fabry-Pérot",
            color=INDIGO, fontsize=11.2, fontweight="bold", ha="left")

    fig.savefig(OUT / "croquis-fabry-perot.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 6. croquis-monte-carlo-tirages.png (Macleod ch. 12)
# ==============================================================================
def gen_croquis_monte_carlo_tirages():
    fig, ax = plt.subplots(figsize=(9.8, 2.85))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 3.0)
    ax.axis("off")

    def draw_stack(x0, y0, widths, show_labels=False):
        # Substrat BK7 clairement séparé
        sub = Rectangle((x0, y0), 0.44, 0.36, facecolor=BK7_BG, edgecolor=RULE, lw=0.9)
        ax.add_patch(sub)
        if show_labels:
            ax.text(x0 + 0.22, y0 - 0.14, "Substrat\nBK7", ha="center", va="top", color=MUTED, fontsize=7.6)
        cx = x0 + 0.46
        for i, w in enumerate(widths):
            fc = INDIGO if i % 2 == 0 else GREEN_SOFT
            ec = INDIGO if i % 2 == 0 else "#9ed4c4"
            ax.add_patch(Rectangle((cx, y0), w, 0.36, facecolor=fc, edgecolor=ec, lw=0.6))
            cx += w + 0.02
        if show_labels:
            ax.text(x0 + 1.38, y0 - 0.14, r"Couches visées $d_i$", ha="center", va="top", color=SLATE, fontsize=8.0)

    # Empilement nominal
    ax.text(0.32, 1.85, "Empilement nominal", color=INDIGO, fontsize=10.2, fontweight="bold")
    nom = [0.24, 0.36, 0.24, 0.36, 0.24, 0.36]
    draw_stack(0.32, 1.32, nom, show_labels=True)

    # Flèches vers 3 tirages simulés
    for y_t in (2.18, 1.38, 0.58):
        _arrow(ax, (2.75, 1.50), (3.55, y_t + 0.18), color=RULE, lw=1.4, mut=10)

    tirages = [
        ("Tirage 1  (dᵢ + δdᵢ)", 2.18, [0.26, 0.34, 0.25, 0.37, 0.22, 0.35], "Conforme", GREEN),
        ("Tirage 2  (dᵢ + δdᵢ)", 1.38, [0.33, 0.28, 0.15, 0.44, 0.30, 0.27], "Non conforme", RED),
        ("Tirage 3  (dᵢ + δdᵢ)", 0.58, [0.22, 0.38, 0.26, 0.34, 0.25, 0.36], "Conforme", GREEN),
    ]
    for lbl, yt, ws, verd, col in tirages:
        ax.text(3.62, yt + 0.43, lbl, color=INDIGO, fontsize=8.7, fontweight="bold")
        draw_stack(3.62, yt, ws)
        _arrow(ax, (6.05, yt + 0.18), (6.45, yt + 0.18), color=RULE, lw=1.3, mut=9)
        ax.add_patch(FancyBboxPatch((6.48, yt + 0.03), 1.50, 0.30, boxstyle="round,pad=0.04",
                                    facecolor="#f8fafc", edgecolor="#cbd5e1", lw=0.8))
        ax.text(7.23, yt + 0.18, r"Spectre $\rightarrow Q_r, \bar{T}_{\mathrm{pass}}, d_{\min}$",
                ha="center", va="center", color=SLATE, fontsize=7.6)
        _arrow(ax, (8.05, yt + 0.18), (8.42, yt + 0.18), color=RULE, lw=1.3, mut=9)
        ax.text(8.50, yt + 0.18, verd, ha="left", va="center", color=col, fontsize=9.5, fontweight="bold")

    ax.text(7.23, 2.75, "Contrôle des critères", ha="center", color=SLATE, fontsize=9.0, fontweight="bold")
    ax.text(6.65, 0.14, "Exemple fictif : 2 conformes / 3 tirages  →  rendement = 67 %",
            ha="center", va="center", color=INDIGO, fontsize=8.8, fontweight="bold",
            bbox=dict(boxstyle="round,pad=0.25", fc=INDIGO_SOFT, ec="none"))

    ax.text(0.32, 2.78, "Un tirage représente un dépôt complet", color=INDIGO, fontsize=11.2, fontweight="bold")
    fig.savefig(OUT / "croquis-monte-carlo-tirages.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 7. croquis-monte-carlo-erreurs.png (GUM / Loi normale)
# ==============================================================================
def gen_croquis_monte_carlo_erreurs():
    fig, ax = plt.subplots(figsize=(9.5, 2.75))
    sigma = 1.0
    x = np.linspace(-3.4, 3.4, 600)
    y = np.exp(-0.5 * (x / sigma) ** 2) / (sigma * np.sqrt(2 * np.pi))

    ax.plot(x, y, color=INDIGO, lw=2.3, zorder=3)
    mask_95 = (x >= -2 * sigma) & (x <= 2 * sigma)
    ax.fill_between(x[mask_95], 0, y[mask_95], color=GREEN_SOFT, alpha=0.85, zorder=1)
    ax.axvline(0, color=RULE, ls=":", lw=1.2, zorder=2)

    for xv, col, lw in [(-2, GREEN, 1.6), (-1, RULE, 1.0), (1, RULE, 1.0), (2, GREEN, 1.6)]:
        yv = np.exp(-0.5 * xv ** 2) / np.sqrt(2 * np.pi)
        ax.plot([xv, xv], [0, yv], "--", color=col, lw=lw, zorder=2)

    # Texte "Environ 95 % des erreurs" bien centré sous la cloche, loin de la courbe
    ax.text(0.0, 0.215, "Environ 95 % des erreurs\n" + r"(entre $-\Delta d$ et $+\Delta d$)",
            ha="center", va="center", color=GREEN, fontsize=9.4, fontweight="bold",
            bbox=dict(boxstyle="round,pad=0.2", fc=GREEN_SOFT, ec="none", alpha=0.9))

    # Flèche sigma = Delta d / 2 exactement entre 0 et +sigma
    _arrow(ax, (0.0, 0.085), (1.0, 0.085), color=GREEN, lw=1.7, style="<->", mut=10, zorder=4)
    ax.text(0.5, 0.102, r"$\sigma = \Delta d / 2$", ha="center", va="bottom",
            color=GREEN, fontsize=9.5, fontweight="bold")

    ax.set_xticks([-2, -1, 0, 1, 2])
    ax.set_xticklabels([r"$-\Delta d$" + "\n" + r"($-2\sigma$)", r"$-\sigma$", "0", r"$+\sigma$", r"$+\Delta d$" + "\n" + r"($+2\sigma$)"],
                       fontsize=9.2)
    ax.set_yticks([])
    ax.set_xlim(-3.4, 3.4)
    ax.set_ylim(0, 0.45)
    ax.set_xlabel("Erreur sur l’épaisseur d’une couche (nm)", fontsize=9.6, labelpad=6)
    ax.set_ylabel("Densité de probabilité", fontsize=9.4)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(RULE)
    ax.spines["bottom"].set_color(RULE)
    ax.set_title("Répartition des erreurs d’épaisseur pour une couche", color=INDIGO, fontsize=11.2, fontweight="bold", loc="left", pad=8)

    fig.tight_layout()
    fig.savefig(OUT / "croquis-monte-carlo-erreurs.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 8. croquis-monte-carlo-verdict.png (IC de Wilson + point p_hat + seuil 90 %)
# ==============================================================================
def gen_croquis_monte_carlo_verdict():
    fig, ax = plt.subplots(figsize=(9.5, 2.65))

    cas = [
        ("Qualifié", 1.0, 92.0, 94.3, 96.0, GREEN),
        ("À confirmer", 2.0, 88.0, 90.8, 93.0, AMBER),
        ("Non qualifié", 3.0, 83.0, 85.7, 88.0, RED),
    ]

    ax.axvline(90.0, color=SLATE, ls="--", lw=1.4, zorder=1)
    ax.text(89.6, 3.55, "Seuil exigé : 90 %", ha="right", va="bottom",
            color=SLATE, fontsize=9.4, fontweight="bold")

    for label, y, lo, p_hat, hi, col in cas:
        ax.plot([lo, hi], [y, y], color=col, lw=2.8, zorder=3)
        ax.plot([lo, lo], [y - 0.14, y + 0.14], color=col, lw=2.0, zorder=3)
        ax.plot([hi, hi], [y - 0.14, y + 0.14], color=col, lw=2.0, zorder=3)
        ax.plot([p_hat], [y], "o", color=col, ms=7.2, zorder=4)
        ax.text(lo, y + 0.22, f"{lo:.0f}", ha="center", va="bottom", color=col, fontsize=8.5)
        ax.text(hi, y + 0.22, f"{hi:.0f}", ha="center", va="bottom", color=col, fontsize=8.5)
        ax.text(p_hat, y - 0.24, rf"$\hat{{p}}={p_hat:.1f}\,\%$", ha="center", va="top",
                color=col, fontsize=8.1, fontweight="bold",
                bbox=dict(boxstyle="round,pad=0.1", fc="white", ec="none", alpha=0.85))
        ax.text(80.6, y, label, ha="right", va="center", color=col, fontsize=9.8, fontweight="bold")

    ax.text(98.2, 3.55, r"● rendement estimé $\hat{p}$    |—| IC à 95 % (Wilson)",
            ha="right", va="bottom", color=MUTED, fontsize=8.3)

    ax.set_xlim(80.8, 98.5)
    ax.set_ylim(0.35, 3.8)
    ax.set_xticks([82, 85, 90, 95, 98])
    ax.set_yticks([])
    ax.set_xlabel("Rendement (%)", fontsize=9.6)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_visible(False)
    ax.spines["bottom"].set_color(RULE)
    ax.set_title("Du rendement estimé et de son IC à 95 % au verdict", color=INDIGO, fontsize=11.2, fontweight="bold", loc="left", pad=8)

    fig.tight_layout()
    fig.savefig(OUT / "croquis-monte-carlo-verdict.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


# ==============================================================================
# 9. croquis-aiguilles.png (Tikhonravov 1996 / Macleod : BFGS + fonction pi(z))
# ==============================================================================
def gen_croquis_aiguilles():
    fig = plt.figure(figsize=(9.8, 5.15))
    gs = fig.add_gridspec(3, 1, height_ratios=[0.90, 1.50, 1.25], hspace=0.52)

    # --- Bandeau haut : empilement H | L avec aiguille H insérée en z* ---
    ax_top = fig.add_subplot(gs[0])
    ax_top.set_xlim(-25, 245)
    ax_top.set_ylim(0, 1.45)
    ax_top.axis("off")

    # Profondeurs : Substrat [-25, 0], Couche 1 (H) [0, 58], Couche 2 (L) [58, 195], Air [195, 245]
    z_star = 128.0
    ax_top.add_patch(Rectangle((-25, 0.25), 25, 0.72, facecolor=BK7_BG, edgecolor=RULE, lw=0.8))
    ax_top.text(-12.5, 0.61, "BK7", ha="center", va="center", color="#17243b", fontsize=8.8, fontweight="bold")

    ax_top.add_patch(Rectangle((0, 0.25), 58, 0.72, facecolor=INDIGO, edgecolor="white", lw=0.8))
    ax_top.text(29, 0.61, "Couche 1 (H)", ha="center", va="center", color="white", fontsize=8.8, fontweight="bold")

    ax_top.add_patch(Rectangle((58, 0.25), 137, 0.72, facecolor=GREEN_SOFT, edgecolor="#9ed4c4", lw=0.8))
    ax_top.text(92, 0.61, r"L$_1$", ha="center", va="center", color=GREEN, fontsize=9.2, fontweight="bold")
    ax_top.text(162, 0.61, r"L$_2$", ha="center", va="center", color=GREEN, fontsize=9.2, fontweight="bold")

    # Aiguille fine H insérée en z*
    ax_top.add_patch(Rectangle((z_star - 2.4, 0.18), 4.8, 0.86, facecolor=BROWN, edgecolor=BROWN, lw=0.8, zorder=5))
    ax_top.annotate(r"Aiguille H ($\delta = 0{,}1\,$nm) en $z^*$", xy=(z_star, 1.05), xytext=(z_star + 22, 1.27),
                    ha="left", va="center", color=BROWN, fontsize=9.0, fontweight="bold",
                    arrowprops=dict(arrowstyle="->", color=BROWN, lw=1.4))

    ax_top.add_patch(Rectangle((195, 0.25), 50, 0.72, facecolor=AIR_BG, edgecolor="#cbd5e1", lw=0.8))
    ax_top.text(220, 0.61, "Air", ha="center", va="center", color="#17243b", fontsize=8.8, fontweight="bold")

    ax_top.set_title("1. Balayage d’une aiguille et fonction de sensibilité π(z)",
                     color=INDIGO, fontsize=10.8, fontweight="bold", loc="left", pad=4)

    # --- Milieu : courbe pi(z) = [J0 - J_delta(z)] / delta alignée sur z ---
    ax_pi = fig.add_subplot(gs[1])
    z = np.linspace(0, 195, 500)
    # Profil lisse réaliste : défavorable dans H (pi < 0), pic favorable dans L en z* = 128 nm
    pi = 0.96 * np.exp(-0.5 * ((z - z_star) / 23.5) ** 2) - 0.55 * np.exp(-0.5 * ((z - 28.0) / 18.0) ** 2) - 0.08
    z_max_idx = int(np.argmax(pi))
    z_peak = float(z[z_max_idx])
    pi_peak = float(pi[z_max_idx])

    ax_pi.axhline(0, color=SLATE, lw=1.1, ls="--", zorder=2)
    ax_pi.axvline(58, color=RULE, lw=0.9, ls=":", zorder=1)
    ax_pi.fill_between(z, 0, pi, where=(pi >= 0), interpolate=True, color=GREEN_SOFT, alpha=0.85, zorder=1)
    ax_pi.fill_between(z, 0, pi, where=(pi < 0), interpolate=True, color="#e2e8f0", alpha=0.65, zorder=1)
    ax_pi.plot(z, pi, color=INDIGO, lw=2.1, zorder=3)

    ax_pi.plot([z_peak], [pi_peak], "o", color=BROWN, ms=6.5, zorder=5)
    ax_pi.plot([z_peak, z_peak], [0, pi_peak], ":", color=BROWN, lw=1.3, zorder=4)
    ax_pi.annotate(r"Maximum en $z^*$ : meilleure insertion", xy=(z_peak + 1.5, pi_peak + 0.01),
                   xytext=(z_peak + 18, pi_peak + 0.12), color=BROWN, fontsize=8.6, fontweight="bold",
                   va="center", arrowprops=dict(arrowstyle="->", color=BROWN, lw=1.1))

    ax_pi.text(129, 0.22, r"$\pi(z) > 0$ : le mérite baisse", ha="center", color=GREEN, fontsize=8.4, fontweight="bold",
               bbox=dict(boxstyle="round,pad=0.12", fc=GREEN_SOFT, ec="none", alpha=0.85))
    ax_pi.text(29, -0.30, r"$\pi(z) \leq 0$ : défavorable", ha="center", color=MUTED, fontsize=8.2,
               bbox=dict(boxstyle="round,pad=0.1", fc="white", ec="none", alpha=0.85))

    ax_pi.set_xlim(-25, 245)
    ax_pi.set_ylim(-0.78, 1.15)
    ax_pi.set_xticks([0, 58, 128, 195])
    ax_pi.set_xticklabels(["0", "58", r"$z^*$", "195"], fontsize=8.6)
    ax_pi.set_yticks([0])
    ax_pi.set_yticklabels(["0"], fontsize=8.6)
    ax_pi.set_xlabel("Profondeur z dans l’empilement (nm)", fontsize=9.1)
    ax_pi.set_ylabel(r"$\pi(z) = \frac{J_0 - J_\delta(z)}{\delta}$", fontsize=9.5)
    ax_pi.spines["top"].set_visible(False)
    ax_pi.spines["right"].set_visible(False)
    ax_pi.spines["left"].set_color(RULE)
    ax_pi.spines["bottom"].set_color(RULE)

    # --- Bas : principe en 3 étapes (BFGS seul -> scission -> BFGS global) ---
    ax_bot = fig.add_subplot(gs[2])
    ax_bot.set_xlim(0, 10)
    ax_bot.set_ylim(0, 1.45)
    ax_bot.axis("off")

    ax_bot.text(0.05, 1.24, "2. Exemple de cycle pour réduire R moyen",
                color=INDIGO, fontsize=10.5, fontweight="bold")

    etapes = [
        (0.10, 2.95, INDIGO_SOFT, INDIGO, "Étape 1 · BFGS seul (H L)", "2 couches · minimum local\n(R moyen plafonne)"),
        (3.52, 2.95, "#fdf3eb", BROWN, "Étape 2 · Insertion en z*", "Scission L → L₁ | H | L₂\n(4 couches, +2 couches)"),
        (6.95, 2.95, GREEN_SOFT, GREEN, "Étape 3 · BFGS global", "L’aiguille grandit et tout se réajuste\n→ R moyen encore plus bas"),
    ]
    for x, w, fc, col, titre, desc in etapes:
        ax_bot.add_patch(FancyBboxPatch((x, 0.12), w, 0.92, boxstyle="round,pad=0.06",
                                        facecolor=fc, edgecolor=col, lw=1.2))
        ax_bot.text(x + w / 2, 0.82, titre, ha="center", va="center", color=col, fontsize=8.8, fontweight="bold")
        ax_bot.text(x + w / 2, 0.39, desc, ha="center", va="center", color=SLATE, fontsize=8.0)

    _arrow(ax_bot, (3.12, 0.58), (3.45, 0.58), color=SLATE, lw=1.6, mut=10)
    _arrow(ax_bot, (6.54, 0.58), (6.88, 0.58), color=SLATE, lw=1.6, mut=10)

    fig.savefig(OUT / "croquis-aiguilles.png", bbox_inches="tight", pad_inches=0.12)
    plt.close(fig)


if __name__ == "__main__":
    gen_schema_empilement()
    gen_schema_spectres()
    gen_croquis_dioptre()
    gen_croquis_quart_onde()
    gen_croquis_fabry_perot()
    gen_croquis_monte_carlo_tirages()
    gen_croquis_monte_carlo_erreurs()
    gen_croquis_monte_carlo_verdict()
    gen_croquis_aiguilles()
    print("9 figures générées dans", OUT)
