"""Uso: inpaint(img, caja_del_escudo_viejo) y luego blend(img, centro_x, arriba, alto, ...).
Valores aprobados (01/12/2026, «término medio»: ni parche nítido ni difuminado):
  bandera de pintando.jpg grande: blend(395, 522, 84, opacity=.98, blur=.7, desat=.08, contrast=.97, mix=.05, shade=.4, wave=3, wave_len=300)
  pañuelos: blend(..., opacity=.94, blur=.5 (.3 si mide < 20 px), desat=.12, contrast=.92, mix=.11, shade=.7)

Pone el escudo guardado sobre una imagen de forma integrada (no como parche).

Pasos: borra el escudo viejo (inpaint), reduce el escudo nuevo, lo suaviza,
le baja saturación y contraste, le pasa la luz y las arrugas de lo que hay debajo,
lo ondula si va sobre una bandera y lo mezcla con algo de transparencia.
"""
import os
import numpy as np, cv2
from PIL import Image, ImageFilter

# Escudo guardado (marca/escudo-aragon.svg) pasado a PNG de 480 x 740 con fondo transparente.
E = Image.open(os.path.join(os.path.dirname(__file__), "..", "escudo-aragon-480.png"))
ESC = E.crop(E.getbbox())  # 436 x 697, con corona


def inpaint(img, box, pad=2):
    a = cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)
    m = np.zeros(a.shape[:2], np.uint8)
    x0, y0, x1, y1 = box
    m[y0 - pad:y1 + pad, x0 - pad:x1 + pad] = 255
    r = cv2.inpaint(a, m, 5, cv2.INPAINT_TELEA)
    return Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGR2RGB))


def blend(img, cx, top, h, *, rot=0.0, opacity=0.88, blur=None, desat=0.25,
          contrast=0.85, mix=0.18, shade=0.8, wave=0.0, wave_len=60.0):
    img = img.convert("RGB")
    w = round(ESC.width * h / ESC.height)
    big = ESC.resize((w * 4, h * 4), Image.LANCZOS)
    e = big.resize((w, h), Image.LANCZOS)
    if rot:
        e = e.rotate(rot, resample=Image.BICUBIC, expand=True)
    if blur is None:
        blur = 0.35 + h / 120
    e = e.filter(ImageFilter.GaussianBlur(blur))
    ea = np.asarray(e).astype(float)
    rgb, al = ea[..., :3], ea[..., 3:] / 255.0
    W, H = e.size
    x0, y0 = round(cx - W / 2), round(top - (H - h) / 2)
    if wave:  # ondula como la bandera
        out = np.zeros_like(ea)
        for x in range(W):
            dy = wave * np.sin(2 * np.pi * (x0 + x) / wave_len)
            M = np.float32([[1, 0, 0], [0, 1, dy]])
            col = cv2.warpAffine(ea[:, x:x + 1], M, (1, H), flags=cv2.INTER_LINEAR, borderValue=0)
            out[:, x:x + 1] = col.reshape(H, 1, 4)
        rgb, al = out[..., :3], out[..., 3:] / 255.0
    base = np.asarray(img).astype(float)
    under = base[y0:y0 + H, x0:x0 + W]
    # saturación y contraste más suaves
    g = rgb.mean(axis=2, keepdims=True)
    rgb = g + (rgb - g) * (1 - desat)
    rgb = 128 + (rgb - 128) * contrast
    # luz y arrugas de debajo
    lum = cv2.GaussianBlur(under.mean(axis=2), (0, 0), max(1.0, h / 25))
    sh = (lum / max(lum.mean(), 1))[..., None]
    rgb = rgb * (1 + (sh - 1) * shade)
    # un poco del color de debajo
    rgb = rgb * (1 - mix) + cv2.GaussianBlur(under, (0, 0), max(1.0, h / 10)) * mix
    a = al * opacity
    base[y0:y0 + H, x0:x0 + W] = under * (1 - a) + np.clip(rgb, 0, 255) * a
    return Image.fromarray(np.clip(base, 0, 255).astype("uint8"))
