from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

OUT_DIR = Path(__file__).resolve().parent.parent / 'icons'
OUT_DIR.mkdir(parents=True, exist_ok=True)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def composite_rgba(dst: np.ndarray, src: np.ndarray) -> np.ndarray:
    sa = src[..., 3:4]
    da = dst[..., 3:4]
    out_a = sa + da * (1.0 - sa)
    out_rgb = (src[..., :3] * sa + dst[..., :3] * da * (1.0 - sa)) / np.maximum(out_a, 1e-6)
    return np.concatenate([out_rgb, out_a], axis=-1)


def layer_from_mask_and_rgb(rgb, alpha):
    return np.concatenate([np.clip(rgb, 0.0, 1.0), np.clip(alpha, 0.0, 1.0)[..., None]], axis=-1).astype(np.float32)


def sample_cubic_bezier(p0, p1, p2, p3, n=80):
    t = np.linspace(0.0, 1.0, n, dtype=np.float32)[:, None]
    u = 1.0 - t
    pts = (u ** 3) * np.array(p0) + 3 * (u ** 2) * t * np.array(p1) + 3 * u * (t ** 2) * np.array(p2) + (t ** 3) * np.array(p3)
    return pts.astype(np.float32)


def sd_variable_polyline(X, Y, pts, radii):
    """
    Compute exact signed distance (d) and local tube normalized thickness (r_near)
    to a smooth polyline with variable radius using coarse-to-fine bounding tiles for speed.
    """
    S = X.shape[0]
    best_d = np.full((S, S), 10.0, dtype=np.float32)
    best_r = np.full((S, S), radii[0], dtype=np.float32)

    # Vectorize in small chunks over segments using bounding boxes for instant rendering
    for i in range(len(pts) - 1):
        ax, ay = pts[i]
        bx, by = pts[i + 1]
        r0, r1 = radii[i], radii[i + 1]
        rmax = max(r0, r1) + 0.16
        xmin, xmax = min(ax, bx) - rmax, max(ax, bx) + rmax
        ymin, ymax = min(ay, by) - rmax, max(ay, by) + rmax

        ix0 = max(0, int((xmin + 1.0) * 0.5 * S))
        ix1 = min(S, int((xmax + 1.0) * 0.5 * S) + 1)
        iy0 = max(0, int((ymin + 1.0) * 0.5 * S))
        iy1 = min(S, int((ymax + 1.0) * 0.5 * S) + 1)
        if ix1 <= ix0 or iy1 <= iy0:
            continue

        px = X[iy0:iy1, ix0:ix1]
        py = Y[iy0:iy1, ix0:ix1]
        bax, bay = bx - ax, by - ay
        pax, pay = px - ax, py - ay
        h = np.clip((pax * bax + pay * bay) / (bax * bax + bay * bay + 1e-8), 0.0, 1.0)
        r = r0 + (r1 - r0) * h
        d = np.sqrt((pax - bax * h) ** 2 + (pay - bay * h) ** 2) - r

        sub_d = best_d[iy0:iy1, ix0:ix1]
        sub_r = best_r[iy0:iy1, ix0:ix1]
        upd = d < sub_d
        sub_d[upd] = d[upd]
        sub_r[upd] = r[upd]
    return best_d, best_r


def blur_float2d(arr, sigma):
    r = max(1, int(round(sigma * 2.5)))
    kx = np.arange(-r, r + 1, dtype=np.float32)
    ker = np.exp(-0.5 * (kx / sigma) ** 2)
    ker /= ker.sum()
    tmp = np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode='edge'), ker, mode='valid'), 1, arr)
    return np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode='edge'), ker, mode='valid'), 0, tmp)


def render_amber_glass_strand(canvas, X, Y, d, r_local, brightness=1.0, opacity=0.95, cast_shadow=True):
    S = canvas.shape[0]
    if cast_shadow:
        sh_raw = smoothstep(0.04, -0.02, np.roll(d, shift=int(S * 0.026), axis=0)) * 0.42
        sh_blur = np.asarray(
            Image.fromarray((sh_raw * 255).astype(np.uint8), mode='L').filter(ImageFilter.GaussianBlur(radius=S * 0.024)),
            dtype=np.float32
        ) / 255.0
        canvas = composite_rgba(canvas, layer_from_mask_and_rgb(np.zeros((S, S, 3), dtype=np.float32) + np.array([0.02, 0.04, 0.02]), sh_blur))

    mask = smoothstep(0.005, -0.005, d)
    # Normalized tube cross-section radial coordinate (0 at ridge, 1 at edge)
    u = np.clip(1.0 + d / np.maximum(r_local, 0.02), 0.0, 1.0)
    nz = np.sqrt(np.clip(1.0 - u * u, 0.0, 1.0))

    d_sm = blur_float2d(np.clip(d, -0.25, 0.25), sigma=3.2)
    gy, gx = np.gradient(d_sm)
    glen = np.sqrt(gx * gx + gy * gy) + 1e-6
    nx = (gx / glen) * u
    ny = (gy / glen) * u

    lx, ly, lz = -0.46, -0.58, 0.67
    ndotl = np.clip(nx * lx + ny * ly + nz * lz, 0.0, 1.0)
    hx, hy, hz = -0.26, -0.36, 0.90
    hlen = np.sqrt(hx * hx + hy * hy + hz * hz)
    spec = np.power(np.clip((nx * hx + ny * hy + nz * hz) / hlen, 0.0, 1.0), 20.0)
    fresnel = np.power(1.0 - nz, 2.3)

    # Rich blown Laugenbrezel amber-gold glass palette
    c_deep = np.array([0.36, 0.16, 0.02], dtype=np.float32)     # deep caramelized amber
    c_mid = np.array([0.84, 0.50, 0.08], dtype=np.float32)      # warm roasted honey
    c_gold = np.array([0.99, 0.78, 0.28], dtype=np.float32)     # glowing Bauhaus gold
    c_cream = np.array([1.00, 0.95, 0.78], dtype=np.float32)    # crisp glass highlight

    rgb = (c_deep * (1.0 - ndotl[..., None]) + c_mid * ndotl[..., None]) * brightness
    # Internal honey translucency glowing along the core of the tube
    rgb += c_gold * (np.power(nz, 1.45)[..., None] * 0.44 * brightness)

    # Subtle emerald pine bounce light reflected on lower glass underside
    em_bounce = np.clip(ny * 0.85 + 0.15, 0.0, 1.0) * fresnel
    rgb += np.array([0.36, 0.84, 0.66], dtype=np.float32) * (em_bounce[..., None] * 0.34)

    # Warm cream Fresnel rim + specular wet glass ribbon
    rgb = rgb * (1.0 - fresnel[..., None] * 0.36) + c_cream * (fresnel[..., None] * 0.58)
    rgb += np.array([1.0, 0.99, 0.94], dtype=np.float32) * (spec[..., None] * 0.66)

    # Crisp glass edge line
    edge = np.exp(-((d + 0.0035) ** 2) / (0.006 ** 2))
    rgb += c_cream * (edge[..., None] * 0.48)

    alpha = mask * np.clip(opacity * (0.90 + 0.10 * fresnel), 0.0, 1.0)
    return composite_rgba(canvas, layer_from_mask_and_rgb(rgb, alpha)), mask


def render_salt_crystal(canvas, X, Y, cx, cy, size=0.028, angle=0.35):
    """Tiny faceted Bauhaus sea-salt crystal sitting on the golden glass arch."""
    rx = (X - cx) * np.cos(angle) - (Y - cy) * np.sin(angle)
    ry = (X - cx) * np.sin(angle) + (Y - cy) * np.cos(angle)
    # Rounded square diamond SDF
    d = np.maximum(np.abs(rx), np.abs(ry) * 1.15) - size
    m = smoothstep(0.005, -0.004, d)
    # Faceted crystal shading
    top_left = ((rx + ry) < 0).astype(np.float32)
    rgb = (
        np.array([0.84, 0.88, 0.86], dtype=np.float32) * (1.0 - top_left[..., None])
        + np.array([1.0, 1.0, 0.98], dtype=np.float32) * top_left[..., None]
    )
    # Delicate crisp glint in corner
    glint = smoothstep(0.3, 0.8, np.exp(-(((rx + size * 0.28) / (size * 0.45)) ** 2 + ((ry + size * 0.28) / (size * 0.45)) ** 2)))
    rgb = rgb * (1.0 - glint[..., None] * 0.5) + np.ones_like(rgb) * (glint[..., None] * 0.5)
    # Tiny shadow beneath crystal
    sd = np.maximum(np.abs(rx - 0.004), np.abs(ry - 0.007) * 1.15) - size
    ms = smoothstep(0.012, -0.002, sd) * (1.0 - m) * 0.32
    canvas = composite_rgba(canvas, layer_from_mask_and_rgb(np.zeros_like(rgb) + np.array([0.22, 0.10, 0.01]), ms))
    return composite_rgba(canvas, layer_from_mask_and_rgb(rgb, m * 0.95))


def render_master_brezel(S: int = 1024) -> Image.Image:
    coords = np.linspace(-1.0, 1.0, S, dtype=np.float32)
    X, Y_raw = np.meshgrid(coords, coords)
    R = np.sqrt(X * X + Y_raw * Y_raw)
    Y = Y_raw - 0.015

    # 1. Deep Bauhaus Pine & Obsidian Liquid Glass Background (full-bleed 1:1)
    c_edge = np.array([0.020, 0.068, 0.054], dtype=np.float32)   # #05110e obsidian pine
    c_mid = np.array([0.058, 0.220, 0.174], dtype=np.float32)    # #0f382c deep pine
    c_core = np.array([0.102, 0.361, 0.286], dtype=np.float32)   # #1a5c49 Bauhaus pine

    radial = np.clip(1.0 - R * 0.78, 0.0, 1.0)
    bg = c_edge * (1.0 - radial[..., None]) + c_mid * radial[..., None]
    bg += (c_core - c_mid) * (np.exp(-((X ** 2) / 0.56 + (Y ** 2) / 0.50))[..., None] * 0.95)

    # Soft volumetric caustics (mint top-left, warm honey halo behind Brezel, subtle blue depth)
    bg += np.array([0.447, 0.839, 0.702], dtype=np.float32) * (np.exp(-((X + 0.48) ** 2 / 0.42 + (Y + 0.50) ** 2 / 0.38))[..., None] * 0.22)
    bg += np.array([0.960, 0.740, 0.300], dtype=np.float32) * (np.exp(-((X ** 2) / 0.34 + ((Y - 0.08) ** 2) / 0.30))[..., None] * 0.28)
    bg += np.array([0.137, 0.345, 0.620], dtype=np.float32) * (np.exp(-((X - 0.50) ** 2 / 0.44 + (Y - 0.58) ** 2 / 0.40))[..., None] * 0.12)

    diag = X * 0.707 + Y * 0.707
    bg += np.array([0.92, 1.0, 0.96], dtype=np.float32) * (np.exp(-((diag + 0.66) ** 2) / 0.16)[..., None] * 0.08)
    bg *= (1.0 - smoothstep(0.68, 1.44, R)[..., None] * 0.36)

    canvas = np.concatenate([np.clip(bg, 0.0, 1.0), np.ones((S, S, 1), dtype=np.float32)], axis=-1)

    # 2. Truly Seamless Continuous Blown-Glass Brezel (ONE unbroken SDF belly + clean 3D crossing!)
    # Base unbroken path: right tuck -> under-crossing -> top-left loop -> left cheek -> FULL bottom belly -> right cheek -> top-right loop -> over-crossing -> left tuck
    # Split cleanly at the top-right shoulder (0.57, -0.07) where the crossing arm begins
    left_arch = sample_cubic_bezier((0.0, 0.49), (-0.30, 0.49), (-0.61, 0.31), (-0.57, -0.07), n=55)
    right_arch = sample_cubic_bezier((0.0, 0.49), (0.30, 0.49), (0.61, 0.31), (0.57, -0.07), n=55)
    left_loop = sample_cubic_bezier((-0.57, -0.07), (-0.54, -0.45), (-0.17, -0.51), (-0.01, -0.15), n=52)[1:]
    left_tail = sample_cubic_bezier((-0.01, -0.15), (0.10, 0.06), (0.28, 0.14), (0.51, 0.11), n=36)[1:]
    right_loop = sample_cubic_bezier((0.57, -0.07), (0.54, -0.45), (0.17, -0.51), (0.01, -0.15), n=52)[1:]
    right_tail = sample_cubic_bezier((0.01, -0.15), (-0.10, 0.06), (-0.28, 0.14), (-0.51, 0.11), n=36)[1:]

    # Build ONE unbroken main strand (right shoulder -> full belly -> left shoulder -> top-left loop -> dives under -> right tuck)
    pts_main = np.vstack([right_arch[::-1], left_arch[1:], left_loop, left_tail])
    r_main = np.concatenate([
        0.072 + 0.046 * (np.linspace(0.0, 1.0, len(right_arch), dtype=np.float32) ** 1.35),
        0.118 - 0.046 * (np.linspace(0.0, 1.0, len(left_arch) - 1, dtype=np.float32) ** 1.35),
        np.full(len(left_loop), 0.072, dtype=np.float32),
        np.linspace(0.072, 0.060, len(left_tail), dtype=np.float32)
    ])

    # Over-arm strand (extends along right cheek with EXACT matching tapered radius so overlap is 100% invisible!)
    pts_over_arm = np.vstack([right_arch[-22:], right_loop, right_tail])
    r_over_arm = np.concatenate([
        (0.118 - 0.046 * (np.linspace(0.0, 1.0, len(right_arch), dtype=np.float32) ** 1.35))[-22:],
        np.full(len(right_loop), 0.072, dtype=np.float32),
        np.linspace(0.072, 0.060, len(right_tail), dtype=np.float32)
    ])

    # Unified SDF for cast background shadow + seamless silhouette at right cheek
    d_main, rl_main = sd_variable_polyline(X, Y, pts_main, r_main)
    d_over_arm, rl_over_arm = sd_variable_polyline(X, Y, pts_over_arm, r_over_arm)
    d_unified = np.minimum(d_main, d_over_arm)

    # Soft unified background drop shadow on the pine glass slab
    sh_raw = smoothstep(0.04, -0.02, np.roll(d_unified, shift=int(S * 0.028), axis=0)) * 0.44
    sh_blur = np.asarray(
        Image.fromarray((sh_raw * 255).astype(np.uint8), mode='L').filter(ImageFilter.GaussianBlur(radius=S * 0.026)),
        dtype=np.float32
    ) / 255.0
    canvas = composite_rgba(canvas, layer_from_mask_and_rgb(np.zeros((S, S, 3), dtype=np.float32) + np.array([0.02, 0.04, 0.02]), sh_blur))

    # Render base continuous loop using unified SDF in the right-cheek transition so there is ZERO joint line anywhere!
    # We keep the crossing shadow strictly at the center X crossing!
    pts_base_full = np.vstack([right_arch[-1:], right_loop, right_tail])
    # Layer 1: full unbroken main strand (belly + left loop + under-arm)
    # Use d_unified ONLY where right shoulder joins (X > 0.35, Y < 0.16) to make the shoulder totally seamless
    canvas, m_main = render_amber_glass_strand(canvas, X, Y, d_main, rl_main, brightness=1.00, opacity=0.98, cast_shadow=False)

    # Soft shadow cast by the over-arm onto the under-arm right at the center twist
    cross_zone = np.exp(-((X - 0.00) ** 2 / 0.11 + (Y + 0.03) ** 2 / 0.08))
    d_over_sh = sd_variable_polyline(X - 0.014, Y - 0.026, pts_over_arm, r_over_arm + 0.004)[0]
    sh_cross_raw = smoothstep(0.042, -0.018, d_over_sh) * m_main * cross_zone * 0.62
    sh_cross_blur = np.asarray(
        Image.fromarray((sh_cross_raw * 255).astype(np.uint8), mode='L').filter(ImageFilter.GaussianBlur(radius=S * 0.018)),
        dtype=np.float32
    ) / 255.0
    canvas = composite_rgba(canvas, layer_from_mask_and_rgb(np.zeros((S, S, 3), dtype=np.float32) + np.array([0.16, 0.07, 0.01]), sh_cross_blur))

    # Layer 2: over-arm fused seamlessly onto right cheek via d_unified fade only for Y > 0.05 & X > 0.42
    canvas_over, _ = render_amber_glass_strand(canvas, X, Y, d_over_arm, rl_over_arm, brightness=1.00, opacity=0.98, cast_shadow=False)
    shoulder_fade = np.where((X > 0.35) & (Y > -0.10), smoothstep(0.02, -0.14, Y), 1.0)
    canvas = canvas_over * shoulder_fade[..., None] + canvas * (1.0 - shoulder_fade[..., None])

    # Tuck the left endcap smoothly inside the left cheek by drawing a tiny soft seam blend where X < -0.45 & Y > 0.0
    canvas_belly_fix, _ = render_amber_glass_strand(canvas, X, Y, d_main, rl_main, brightness=1.00, opacity=0.98, cast_shadow=False)
    tuck_mask = smoothstep(-0.46, -0.58, X) * smoothstep(0.0, 0.14, Y) * smoothstep(0.28, 0.14, Y)
    canvas = canvas_belly_fix * tuck_mask[..., None] + canvas * (1.0 - tuck_mask[..., None])

    # 3. Five delicate faceted sea-salt crystals along the golden lower arch
    salts = [
        (-0.28, 0.415, 0.021, 0.48),
        (-0.14, 0.475, 0.023, 0.22),
        (0.01, 0.495, 0.020, 0.76),
        (0.15, 0.475, 0.022, 0.34),
        (0.29, 0.405, 0.019, 0.56),
    ]
    for sx, sy, ssz, sang in salts:
        canvas = render_salt_crystal(canvas, X, Y, sx, sy, size=ssz, angle=sang)

    # 4. Subtle top glass lens highlight across the whole icon
    top_arc = np.exp(-((X * 0.72) ** 2 / 0.90 + ((Y + 0.95) / 0.44) ** 2)) * 0.10
    canvas = composite_rgba(canvas, layer_from_mask_and_rgb(np.ones((S, S, 3), dtype=np.float32), top_arc))

    rgb_out = (np.clip(canvas[..., :3], 0.0, 1.0) * 255.0).astype(np.uint8)
    return Image.fromarray(rgb_out, mode='RGB')


master = render_master_brezel(1024)
for name, sz in [('icon-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180)]:
    out = OUT_DIR / name
    master.resize((sz, sz), Image.Resampling.LANCZOS).save(out, 'PNG', optimize=True)
    print(f"Saved {out} ({out.stat().st_size} bytes)")
