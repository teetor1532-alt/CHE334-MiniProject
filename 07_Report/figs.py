import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle
import os

OUT = os.path.dirname(os.path.abspath(__file__))
HOT, COLD = '#c0392b', '#1f5fa8'
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 9})


def arrow(ax, x0, y0, x1, y1, c, text, ha='center', va='center', tx=None, ty=None):
    ax.annotate('', xy=(x1, y1), xytext=(x0, y0),
                arrowprops=dict(arrowstyle='-|>', lw=2, color=c, mutation_scale=14))
    if text:
        ax.text(tx if tx is not None else x0, ty if ty is not None else y0, text, color=c,
                ha=ha, va=va, fontsize=8.2, linespacing=1.25)


def shell(ax, title, kettle=False):
    ax.set_xlim(0, 10); ax.set_ylim(0.3, 11.4); ax.axis('off')
    if kettle:
        ax.add_patch(FancyBboxPatch((2.0, 3.2), 6.6, 3.8, boxstyle='round,pad=0.05,rounding_size=1.6',
                                    fc='#f4f4f4', ec='k', lw=1.4))
        ax.add_patch(Rectangle((1.0, 4.0), 1.0, 2.2, fc='#e8e8e8', ec='k', lw=1.4))
        for y in (4.4, 4.8, 5.2, 5.6):
            ax.plot([2.0, 6.6], [y, y], color='#888', lw=0.8)
        ax.add_patch(Rectangle((7.0, 3.3), 0.12, 1.9, fc='#888', ec='#888'))  # weir
    else:
        ax.add_patch(Rectangle((2.0, 3.6), 6.4, 2.8, fc='#f4f4f4', ec='k', lw=1.4))
        ax.add_patch(Rectangle((1.0, 3.6), 1.0, 2.8, fc='#e8e8e8', ec='k', lw=1.4))
        ax.add_patch(Rectangle((8.4, 3.6), 0.7, 2.8, fc='#e8e8e8', ec='k', lw=1.4))
        for y in (4.2, 4.7, 5.3, 5.8):
            ax.plot([2.0, 8.4], [y, y], color='#888', lw=0.8)
    ax.text(5.2, 11.3, title, ha='center', va='top', fontsize=10, fontweight='bold')


import numpy as np
LEG = {'fig_heater.png': dict(loc='lower right', bbox_to_anchor=(1, 0.1)), 'fig_hx.png': dict(loc='lower right', bbox_to_anchor=(1, 0.1)), 'fig_cooler.png': dict(loc='upper left', bbox_to_anchor=(0, 0.92))}
L_NAME = ['']
L_TUBE = {'fig_heater.png': 2.784, 'fig_cooler.png': 5.064, 'fig_cond.png': 4.757, 'fig_reb.png': 2.640, 'fig_hx.png': 3.205}


def qt(ax, Q, hot, cold, hlab, clab, note=None, L=1.0):
    """hot/cold: lists of (q_frac, T) from cold end (q=0) to hot end (q=Q).
    Converted to position along the exchanger assuming constant U: dx ∝ dQ / ΔT."""
    q = np.linspace(0, 1, 2001)
    Th = np.interp(q, [f for f, _ in hot], [t for _, t in hot])
    Tc = np.interp(q, [f for f, _ in cold], [t for _, t in cold])
    inv = 1.0 / np.maximum(Th - Tc, 1e-6)
    x = np.concatenate([[0], np.cumsum(0.5 * (inv[1:] + inv[:-1]) * np.diff(q))])
    x = x / x[-1] * L
    ax.plot(x, Th, color=HOT, lw=2.2, label=hlab)
    ax.plot(x, Tc, color=COLD, lw=2.2, label=clab)
    # flow-direction arrows (countercurrent)
    for arr, T, c, rev in ((x, Th, HOT, True), (x, Tc, COLD, False)):
        i0, i1 = (int(0.62 * len(q)), int(0.55 * len(q))) if rev else (int(0.45 * len(q)), int(0.52 * len(q)))
        k0 = np.searchsorted(arr, 0.6 * L if rev else 0.4 * L); k1 = np.searchsorted(arr, 0.5 * L)
        ax.annotate('', xy=(arr[k1], T[k1]), xytext=(arr[k0], T[k0]), arrowprops=dict(arrowstyle='-|>', color=c, lw=1.6, mutation_scale=13))
    ax.annotate(f'{Th[0]:.1f} °C', (0, Th[0]), textcoords='offset points', xytext=(4, 6), ha='left', color=HOT, fontsize=8)
    ax.annotate(f'{Th[-1]:.1f} °C', (L, Th[-1]), textcoords='offset points', xytext=(-4, 6), ha='right', color=HOT, fontsize=8)
    ax.annotate(f'{Tc[0]:.1f} °C', (0, Tc[0]), textcoords='offset points', xytext=(4, -13), ha='left', color=COLD, fontsize=8)
    ax.annotate(f'{Tc[-1]:.1f} °C', (L, Tc[-1]), textcoords='offset points', xytext=(-4, -13), ha='right', color=COLD, fontsize=8)
    ax.set_xlabel('Position along tube length, x (m)'); ax.set_ylabel('Temperature (°C)')
    ax.grid(alpha=0.3); ax.legend(**LEG.get(L_NAME[0], dict(loc='center right')), fontsize=8, frameon=False)
    ax.set_xlim(0, L)
    lo = min(Tc); hi_ = max(Th)
    ax.set_ylim(lo - 0.12 * (hi_ - lo) - 2, hi_ + 0.12 * (hi_ - lo) + 2)
    if note:
        ax.text(0.98, 0.04, note, transform=ax.transAxes, ha='right', va='bottom', fontsize=7.5, color='#444')
    ax.set_title(f'Temperature profile vs. position (L = {L:g} m)', fontsize=9.5)


def make(name, draw, Q, hot, cold, hlab, clab, note=None):
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(10.4, 4.1), gridspec_kw={'width_ratios': [1.15, 1]})
    draw(a1)
    L_NAME[0] = name
    qt(a2, Q, hot, cold, hlab, clab, note, L=L_TUBE[name])
    fig.tight_layout()
    fig.savefig(os.path.join(OUT, name), dpi=200)
    plt.close(fig)


# ---------- Heater (AEM, 4 tube passes) ----------
def d_heater(ax):
    shell(ax, 'Heater MER-HP — TEMA AEM + bellows (1 shell, 4 tube passes)')
    ax.add_patch(Rectangle((4.9, 3.6), 0.6, 2.8, fc='none', ec='k', lw=1, hatch='///'))  # bellows
    ax.text(5.2, 3.3, 'bellows', ha='center', va='top', fontsize=7.5)
    arrow(ax, 3.0, 8.1, 3.0, 6.45, HOT, 'Steam 5 bar (sat.)\n151.8 °C, 3,110 kg/h\n(shell side)', tx=3.0, ty=8.2, va='bottom')
    arrow(ax, 7.6, 3.55, 7.6, 1.9, HOT, 'Condensate\n151.8 °C', tx=7.6, ty=1.8, va='top')
    arrow(ax, 0.1, 4.1, 1.0, 4.1, COLD, 'T-MEOH 15 atm\n47.4 °C\n32,217 kg/h', tx=0.1, ty=3.5, ha='left', va='top')
    arrow(ax, 1.0, 5.9, 0.1, 5.9, COLD, 'TM-H\n125.9 °C', tx=0.1, ty=6.5, ha='left', va='bottom')


make('fig_heater.png', d_heater, 1821.2,
     [(0, 151.8), (1, 151.8)], [(0, 47.4), (1, 125.9)],
     'Steam (condensing, shell)', 'T-MEOH (liquid, tube)', 'F = 1 (isothermal condensation)')


# ---------- Cooler (AES, 2 tube passes) ----------
def d_cooler(ax):
    shell(ax, 'Cooler — TEMA AES (1 shell, 2 tube passes)')
    ax.text(8.75, 3.3, 'floating\nhead', ha='center', va='top', fontsize=7.5)
    arrow(ax, 3.0, 8.1, 3.0, 6.45, HOT, 'BUAC-P (BuAc product)\n185.9 °C, 13,689 kg/h\n(shell side)', tx=3.0, ty=8.2, va='bottom')
    arrow(ax, 7.6, 3.55, 7.6, 1.9, HOT, 'BuAc to storage\n40.0 °C', tx=7.6, ty=1.8, va='top')
    arrow(ax, 0.1, 4.1, 1.0, 4.1, COLD, 'Cooling water\n30 °C\n110,665 kg/h', tx=0.1, ty=3.5, ha='left', va='top')
    arrow(ax, 1.0, 5.9, 0.1, 5.9, COLD, 'CW return\n40 °C', tx=0.1, ty=6.5, ha='left', va='bottom')


make('fig_cooler.png', d_cooler, 1291.6,
     [(0, 40.0), (1, 185.9)], [(0, 30.0), (1, 40.0)],
     'BuAc product (shell)', 'Cooling water (tube)', 'F = 0.84 (Excel) / 0.90 (EDR); ΔT min = 10 K')


# ---------- Condenser C2 (AJM x2 parallel) ----------
def d_cond(ax):
    shell(ax, 'Condenser C2 — TEMA AJM ×2 shells in parallel (2 tube passes)')
    arrow(ax, 5.2, 8.1, 5.2, 6.45, HOT, 'Overhead vapor (MeAc/MeOH)\n56.3 °C, 87,019 kg/h total\n(shell, divided flow)', tx=5.2, ty=8.2, va='bottom')
    arrow(ax, 2.9, 3.55, 2.9, 1.9, HOT, 'Condensate\n55.5 °C', tx=2.9, ty=1.8, va='top')
    arrow(ax, 7.6, 3.55, 7.6, 1.9, HOT, 'Condensate\n55.5 °C', tx=7.6, ty=1.8, va='top')
    arrow(ax, 0.1, 4.1, 1.0, 4.1, COLD, 'CW 30 °C\n1,137,112 kg/h', tx=0.1, ty=3.5, ha='left', va='top')
    arrow(ax, 1.0, 5.9, 0.1, 5.9, COLD, 'CW 40 °C', tx=0.1, ty=6.5, ha='left', va='bottom')


make('fig_cond.png', d_cond, 13194.3,
     [(0, 55.45), (1, 56.29)], [(0, 30.0), (1, 40.0)],
     'Overhead vapor (condensing, shell)', 'Cooling water (tube)', 'Near-azeotrope: condensing range < 1 K')


# ---------- Reboiler C2 (BKU kettle) ----------
def d_reb(ax):
    shell(ax, 'Reboiler C2 — TEMA BKU kettle (281 U-tubes)', kettle=True)
    arrow(ax, 4.6, 7.0, 4.6, 8.6, HOT if False else '#7a4d00', 'Boil-up vapor (MeOH)\n68.0 °C, 35,116 kg/h', tx=4.6, ty=8.7, va='bottom')
    arrow(ax, 4.0, 1.6, 4.0, 3.2, '#7a4d00', 'Liquid from stage 39\n69.2 °C, 40,617 kg/h', tx=4.0, ty=1.5, va='top')
    arrow(ax, 7.9, 3.25, 7.9, 1.6, '#7a4d00', 'Bottoms\n(MeOH product)', tx=7.9, ty=1.5, va='top')
    arrow(ax, 0.1, 5.8, 1.0, 5.8, HOT, 'Steam 3 bar\n133.6 °C\n17,689 kg/h', tx=0.1, ty=6.4, ha='left', va='bottom')
    arrow(ax, 1.0, 4.4, 0.1, 4.4, HOT, 'Condensate\n129.5 °C', tx=0.1, ty=3.8, ha='left', va='top')


make('fig_reb.png', d_reb, 10593.3,
     [(0, 129.47), (0.08, 133.3), (1, 133.55)], [(0, 67.99), (1, 69.21)],
     'Steam (condensing, tube)', 'MeOH (boiling, shell)', 'Kettle pool boiling, ΔT ≈ 64 K')


# ---------- HEATX (BEM, heat recovery) ----------
def d_hx(ax):
    shell(ax, 'HEATX (heat recovery) — TEMA BEM + bellows (4 tube passes)')
    ax.add_patch(Rectangle((4.9, 3.6), 0.6, 2.8, fc='none', ec='k', lw=1, hatch='///'))
    arrow(ax, 7.6, 8.1, 7.6, 6.45, HOT, 'T-BUOH (VF 0.37)\n163.6 °C, 27,284 kg/h\n(shell side)', tx=7.6, ty=8.2, va='bottom')
    arrow(ax, 3.0, 3.55, 3.0, 1.9, HOT, 'to BUR-HP trim\n147.5 °C', tx=3.0, ty=1.8, va='top')
    arrow(ax, 0.1, 4.1, 1.0, 4.1, COLD, 'T-MEOH 15 atm\n47.4 °C\n32,217 kg/h', tx=0.1, ty=3.5, ha='left', va='top')
    arrow(ax, 1.0, 5.9, 0.1, 5.9, COLD, 'TM-H\n125.9 °C', tx=0.1, ty=6.5, ha='left', va='bottom')


make('fig_hx.png', d_hx, 1821.5,
     [(0, 147.47), (1, 163.59)], [(0, 47.36), (1, 125.88)],
     'T-BUOH (partial condensation, shell)', 'T-MEOH (liquid, tube)', 'ΔT min ≈ 37.7 K (hot end)')
print('done')
