from pathlib import Path
import re
from itertools import product

tokens = Path(__file__).resolve().parents[1] / "previews" / "tokens.css"
text = tokens.read_text(encoding="utf-8") + tokens.with_name("functional.css").read_text(encoding="utf-8")
palettes = {}
for selector, name in (
    (":root", "Editorial"),
    ('[data-theme="utility"]', "Utilitário"),
    ('[data-theme="celebration"]', "Celebração"),
    ('[data-theme="functional"]', "Funcional"),
):
    body = re.search(re.escape(selector) + r"\s*\{([^}]+)\}", text)[1]
    declared = dict(re.findall(r"--([\w-]+):\s*(#[\dA-F]{6});", body))
    palettes[name] = {**palettes.get("Editorial", {}), **declared}

def luminance(color):
    rgb = [int(color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
    linear = [channel / 12.92 if channel <= .04045 else ((channel + .055) / 1.055) ** 2.4
              for channel in rgb]
    return sum(channel * weight for channel, weight in zip(linear, [.2126, .7152, .0722]))

def contrast(first, second):
    lo, hi = sorted((luminance(first), luminance(second)))
    return (hi + .05) / (lo + .05)

text_pairs = [
    *product(("ink", "muted"), ("bg", "subtle", "surface")),
    ("ink", "number"), ("on-primary", "primary"), ("on-selected", "selected"),
    ("error", "surface"), ("success", "subtle"), ("warning", "subtle"),
    ("on-disabled", "disabled"),
]
control_pairs = list(product(("control", "focus"), ("bg", "subtle", "surface", "number")))
for name, values in palettes.items():
    for pairs, threshold in ((text_pairs, 4.5), (control_pairs, 3)):
        results = [(contrast(values[first], values[second]), first, second) for first, second in pairs]
        minimum = min(results)
        print(f"{name}: {len(results)} pares ≥ {threshold}:1, mínimo {minimum[0]:.2f}:1 ({minimum[1]}/{minimum[2]})")
        assert minimum[0] >= threshold, (name, minimum)

for first, second, threshold in (
    ("#FFF7FD", "#392052", 4.5),
    ("#F4E2F7", "#392052", 4.5),
    ("#352050", "#EF9F88", 4.5),
    ("#FBE190", "#392052", 3),
    ("#FFFCF0", "#153D30", 4.5),
):
    value = contrast(first, second)
    assert value >= threshold, (first, second, value)
print("5 pares adicionais de texto e foco em composições escuras passaram.")

functional = palettes["Funcional"]
for first, second, threshold in (
    ("ink", "bg", 4.5),
    ("primary", "surface", 3),
    ("primary", "subtle", 3),
    ("error", "error-bg", 4.5),
    ("warning", "warning-bg", 4.5),
):
    value = contrast(functional[first], functional[second])
    assert value >= threshold, (first, second, value)
    print(f"Funcional: {first}/{second} = {value:.2f}:1")

green_body = re.search(r'\[data-appearance="green"\]:is\([^\n]+\)\s*\{([^}]+)\}', text)[1]
green = {**functional, **dict(re.findall(r"--([\w-]+):\s*(#[\dA-F]{6});", green_body))}
for first, second, threshold in (
    ("ink", "bg", 4.5),
    ("muted", "bg", 4.5),
    ("on-chrome", "chrome", 4.5),
    ("focus", "bg", 3),
    ("chrome-border", "bg", 3),
):
    value = contrast(green[first], green[second])
    assert value >= threshold, (first, second, value)
    print(f"Tema verde: {first}/{second} = {value:.2f}:1")
