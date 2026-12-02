#!/usr/bin/env python3
"""Import ProductList xlsx: generate product images + JSON for Laravel import."""

from __future__ import annotations

import json
import re
from collections import OrderedDict
from pathlib import Path

import openpyxl
from PIL import Image, ImageDraw, ImageFont

XLSX = Path(r"C:\Users\Barney\Downloads\Telegram Desktop\ProductList 11202026.xlsx")
OUT_DIR = Path(__file__).resolve().parent / "storage" / "app" / "public" / "uploads" / "2026" / "03" / "import"
JSON_OUT = Path(__file__).resolve().parent / "storage" / "app" / "product_list_import.json"

CATEGORY_MAP = {
    "alcoholic beverages": ("Alcoholic Beverages", "snacks"),
    "beverages": ("Beverages", "snacks"),
    "breakfast items": ("Breakfast Items", "pantry"),
    "canned & packaged foods": ("Canned & Packaged Foods", "pantry"),
    "canned and packaged foods": ("Canned & Packaged Foods", "pantry"),
    "cooking ingredients": ("Cooking Ingredients", "pantry"),
    "dairy and eggs": ("Dairy & Eggs", "frozen"),
    "food staples": ("Food Staples", "pantry"),
    "general merchandise": ("General Merchandise", "household"),
    "household cleaning": ("Household Cleaning", "household"),
    "household cleanings": ("Household Cleaning", "household"),
    "household pest control": ("Household Pest Control", "household"),
    "meat, fish, and frozen foods": ("Meat, Fish & Frozen", "frozen"),
    "paper products": ("Paper Products", "household"),
    "personal care": ("Personal Care", "household"),
    "sauces, condiments & dressings": ("Sauces & Condiments", "pantry"),
    "snacks": ("Snacks", "snacks"),
    "stationery and small household items": ("Stationery & Household", "household"),
}

CATEGORY_COLORS = {
    "snacks": ((180, 52, 52), (255, 245, 240)),
    "pantry": ((140, 90, 40), (255, 250, 240)),
    "frozen": ((40, 100, 150), (240, 248, 255)),
    "household": ((70, 100, 70), (244, 250, 244)),
    "produce": ((60, 120, 60), (242, 252, 242)),
}


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")[:180] or "item"


def normalize_category(raw: str | None) -> tuple[str, str]:
    key = (raw or "Uncategorized").strip().lower()
    if key in CATEGORY_MAP:
        return CATEGORY_MAP[key]
    return (raw.strip().title() if raw else "General", "pantry")


def round_price(value) -> float:
    try:
        return round(float(value), 2)
    except (TypeError, ValueError):
        return 0.0


def load_font(size: int):
    candidates = [
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\calibri.ttf",
    ]
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_width: int) -> list[str]:
    words = text.split()
    if not words:
        return [""]
    lines: list[str] = []
    current = words[0]
    for word in words[1:]:
        trial = f"{current} {word}"
        if draw.textlength(trial, font=font) <= max_width:
            current = trial
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines[:5]


def generate_image(product_name: str, category_label: str, website_slug: str, out_path: Path) -> None:
    accent, bg = CATEGORY_COLORS.get(website_slug, CATEGORY_COLORS["pantry"])
    size = 800
    img = Image.new("RGB", (size, size), bg)
    draw = ImageDraw.Draw(img)

    # Soft radial-like rectangles
    for i, alpha_pad in enumerate((40, 80, 120)):
        inset = 30 + i * 18
        color = tuple(min(255, c + alpha_pad) for c in bg)
        draw.rounded_rectangle(
            [inset, inset, size - inset, size - inset],
            radius=36,
            outline=tuple(min(255, c + 30) for c in accent),
            width=2,
        )

    # Top accent bar
    draw.rectangle([0, 0, size, 18], fill=accent)
    draw.rectangle([0, size - 18, size, size], fill=accent)

    # Circular badge
    badge = [310, 150, 490, 330]
    draw.ellipse(badge, fill=accent)
    draw.ellipse([330, 170, 470, 310], fill=bg)

    title_font = load_font(42)
    meta_font = load_font(24)
    brand_font = load_font(20)

    lines = wrap_text(draw, product_name, title_font, 640)
    y = 390
    for line in lines:
        w = draw.textlength(line, font=title_font)
        draw.text(((size - w) / 2, y), line, fill=(35, 30, 28), font=title_font)
        y += 52

    cat_w = draw.textlength(category_label, font=meta_font)
    draw.text(((size - cat_w) / 2, y + 18), category_label, fill=accent, font=meta_font)

    brand = "HAMERE MARKET"
    bw = draw.textlength(brand, font=brand_font)
    draw.text(((size - bw) / 2, size - 70), brand, fill=(90, 90, 90), font=brand_font)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "JPEG", quality=88)


def main() -> None:
    wb = openpyxl.load_workbook(XLSX, data_only=True)
    ws = wb["ProductList"]
    rows = list(ws.iter_rows(values_only=True))
    header = list(rows[0])
    idx = {name: i for i, name in enumerate(header)}

    categories: "OrderedDict[str, dict]" = OrderedDict()
    products = []
    used_slugs: set[str] = set()

    for order, row in enumerate(rows[1:], start=1):
        name = row[idx["ProductName"]]
        if name is None or str(name).strip() == "":
            continue
        name = str(name).strip()
        sku = str(row[idx["ProductNumber"]] or f"SKU-{order}").strip()
        unit = str(row[idx["QuantityUom"]] or "Pcs").strip()
        price = round_price(row[idx["DefaultSalesPrice"]])
        raw_cat = row[idx["PrimaryProductCategory"]]
        cat_label, website_slug = normalize_category(str(raw_cat) if raw_cat else None)
        cat_slug = slugify(cat_label)

        if cat_slug not in categories:
            categories[cat_slug] = {
                "name": cat_label,
                "slug": cat_slug,
                "website_slug": website_slug,
                "order": len(categories) + 1,
            }

        base_slug = slugify(f"{sku}-{name}")
        slug = base_slug
        n = 2
        while slug in used_slugs:
            slug = f"{base_slug}-{n}"
            n += 1
        used_slugs.add(slug)

        filename = f"{slug}.jpg"
        rel_path = f"uploads/2026/03/import/{filename}"
        generate_image(name, cat_label, website_slug, OUT_DIR / filename)

        products.append(
            {
                "sku": sku,
                "name": name,
                "slug": slug,
                "unit": unit,
                "price": price,
                "category_slug": cat_slug,
                "stock_status": "stock",
                "is_active": True,
                "is_special": order <= 8,
                "order": order,
                "image_path": rel_path,
                "image_title": name,
            }
        )

    payload = {
        "categories": list(categories.values()),
        "products": products,
    }
    JSON_OUT.parent.mkdir(parents=True, exist_ok=True)
    JSON_OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"categories={len(categories)} products={len(products)}")
    print(f"images={OUT_DIR}")
    print(f"json={JSON_OUT}")


if __name__ == "__main__":
    main()
