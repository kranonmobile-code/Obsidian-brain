import json, hashlib
raw = open("index.orig.json", encoding="utf-8").read()
i = raw.index("*/") + 2
header, body = raw[:i], raw[i:]
data = json.loads(body)
S = data["sections"]
before = json.loads(json.dumps(data))

def with_disabled(sec):
    out = {}
    for k, v in sec.items():
        if k == "disabled": continue
        if k == "name": out["disabled"] = True
        out[k] = v
    if "disabled" not in out: out["disabled"] = True
    return out

IMG = "shopify://shop_images/veyr-rail-{}.webp"
cards = [
  ("cat_bracelets", {"collection": "bracelets", "max_products": 30, "title": "Bracelets", "tag": "Wrist stack", "link_label": "Explore bracelets", "stone": IMG.format("rots-armbanden"), "ground": 63}),
  ("cat_chains", {"collection": "chains", "extra_products": ["layered-chain-set-2-chains"], "max_products": 30, "title": "Chains", "tag": "Daily essentials", "link_label": "Explore chains", "stone": IMG.format("rots-kettingen"), "ground": 64}),
  ("cat_rings", {"collection": "rings", "max_products": 30, "title": "Rings", "tag": "New releases", "link_label": "The rings have landed", "stone": IMG.format("rots-ringen"), "foreground": IMG.format("rots-ringen-voorgrond"), "ground": 61}),
]
cuts = [
  ("cut_pave_cuban", "pave-cuban-bracelet", "float", 100, 5),
  ("cut_tennis", "adjustable-tennis-bracelet", "float", 100, 5),
  ("cut_polished_serpentine", "polished-serpentine-bracelet-1-8-mm", "float", 100, 5),
  ("cut_curb_chain", "curb-chain-1-8-mm", "hang", 100, 1),
  ("cut_cubed_serpentine", "cubed-serpentine-chain-1-5-mm", "hang", 100, 1),
  ("cut_knot_ring", "two-tone-knot-ring", "float", 82, 6),
  ("cut_scroll_ring", "engraved-scroll-ring", "float", 82, 6),
]
blocks = {k: {"type": "category", "settings": s} for k, s in cards}
for k, h, mode, scale, lift in cuts:
    blocks[k] = {"type": "cutout", "settings": {"product": h, "image": IMG.format(h), "mode": mode, "scale": scale, "lift": lift}}
rail = {
  "type": "veyr-category-rail",
  "blocks": blocks,
  "block_order": list(blocks.keys()),
  "name": "VEYR Category Rail",
  "settings": {
    "eyebrow": "Shop by category", "heading": "Find your signature.", "subheading": "Chains, bracelets & rings",
    "ember_density": "medium", "show_smoke": True,
    "badge_1": "waterproof", "badge_2": "stainless-steel", "badge_3": "14-day-returns",
    "padding_top": 56, "padding_bottom": 48,
  },
}

newS = {}
for k, v in S.items():
    if k == "veyr_bestsellers":
        newS["veyr_category_rail"] = rail
    newS[k] = with_disabled(v) if k in ("veyr_bestsellers", "veyr_categories") else v
data["sections"] = newS
order = data["order"]
order.insert(order.index("veyr_bestsellers"), "veyr_category_rail")

out = header + "\n" + json.dumps(data, indent=2, ensure_ascii=False) + "\n"
open("index.new.json", "w", encoding="utf-8", newline="\n").write(out)

# ---- diff check
after = json.loads(out[out.index("*/") + 2:])
changed = [k for k in before["sections"] if before["sections"][k] != after["sections"].get(k)]
added = [k for k in after["sections"] if k not in before["sections"]]
print("sections before/after:", len(before["sections"]), len(after["sections"]))
print("added:", added, "changed:", changed)
for k in changed:
    a = dict(after["sections"][k]); a.pop("disabled", None)
    b = dict(before["sections"][k]); b.pop("disabled", None)
    print(" ", k, "identical apart from disabled:", a == b)
print("order before:", before["order"])
print("order after: ", after["order"])
print("disabled after:", [k for k, v in after["sections"].items() if v.get("disabled")])
print("bytes", len(out.encode()), "md5", hashlib.md5(out.encode()).hexdigest())
