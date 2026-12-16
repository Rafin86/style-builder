"""Writes catalog/level1.json: the starter (example) catalogue for level one.

Every item is an example, not a real product: no real brands, no store links.
The file has the same shape a store feed will later be turned into, so the app reads both the same way.
Run: python3 scripts/make-level1-catalog.py
"""
import json, pathlib

# (pieceId, name, tier, colour name, hex, style, fit, fit info, price)
# fit info: 'chart' = garment measurements listed, 'named' = a named fit only, 'generic' = S/M/L only
ITEMS = [
    # White tees (top price 30)
    ('white-tee', 'Heavyweight crew tee', 'mid', 'white', '#f7f7f5', 'classic', 'regular', 'chart', 28),
    ('white-tee', 'Pima cotton tee', 'premium', 'white', '#fbfbf9', 'classic', 'slim', 'chart', 34),
    ('white-tee', 'Everyday crew tee, 3-pack', 'budget', 'white', '#f5f5f2', 'classic', 'regular', 'generic', 18),
    ('white-tee', 'Slub cotton tee', 'mid', 'off-white', '#f1ece1', 'relaxed', 'relaxed', 'named', 24),
    ('white-tee', 'Tall-fit crew tee', 'budget', 'white', '#f8f8f6', 'classic', 'tall', 'chart', 16),
    ('white-tee', 'Supima crew tee', 'mid', 'white', '#fafaf8', 'classic', 'slim', 'named', 22),
    ('white-tee', 'Organic cotton crew tee', 'mid', 'cream', '#efe7d6', 'relaxed', 'regular', 'chart', 26),
    # Crewneck (70)
    ('crewneck', 'Merino crewneck', 'premium', 'burgundy', '#6e1f33', 'classic', 'slim', 'chart', 78),
    ('crewneck', 'Cotton crewneck', 'mid', 'navy', '#22304f', 'classic', 'regular', 'chart', 58),
    ('crewneck', 'Lambswool crewneck', 'mid', 'camel', '#b9875a', 'textured', 'regular', 'named', 64),
    ('crewneck', 'Cashmere-blend crewneck', 'premium', 'forest green', '#24483a', 'classic', 'slim', 'chart', 89),
    ('crewneck', 'Cotton-blend crewneck', 'budget', 'oatmeal', '#d8cbb3', 'classic', 'relaxed', 'generic', 34),
    ('crewneck', 'Fine-gauge crewneck', 'budget', 'charcoal', '#3a3c40', 'classic', 'regular', 'named', 39),
    ('crewneck', 'Shetland wool crewneck', 'mid', 'rust', '#9a4a28', 'classic', 'regular', 'chart', 55),
    ('crewneck', 'Merino crewneck', 'mid', 'royal blue', '#27408b', 'classic', 'slim', 'chart', 62),
    # Oxford (60)
    ('oxford', 'Button-down oxford', 'mid', 'light blue', '#a9c3e0', 'classic', 'slim', 'chart', 58),
    ('oxford', 'Washed oxford', 'budget', 'white', '#f6f6f3', 'relaxed', 'regular', 'generic', 30),
    ('oxford', 'Brushed oxford', 'mid', 'navy', '#2a3550', 'classic', 'regular', 'named', 46),
    ('oxford', 'Pinpoint oxford', 'premium', 'pink', '#e6b8c2', 'classic', 'slim', 'chart', 74),
    ('oxford', 'Garment-dyed oxford', 'mid', 'sage', '#9aab8f', 'relaxed', 'regular', 'chart', 52),
    ('oxford', 'Stretch oxford', 'budget', 'light blue', '#b3cbe6', 'classic', 'athletic', 'named', 35),
    ('oxford', 'Heavy oxford', 'premium', 'white', '#f9f9f6', 'classic', 'regular', 'chart', 68),
    # White dress shirt (70)
    ('white-dress-shirt', 'Poplin dress shirt', 'mid', 'white', '#fbfbfa', 'classic', 'slim', 'chart', 64),
    ('white-dress-shirt', 'Twill dress shirt', 'mid', 'white', '#f8f8f6', 'classic', 'regular', 'chart', 58),
    ('white-dress-shirt', 'Non-iron dress shirt', 'budget', 'white', '#f9f9f7', 'easy care', 'regular', 'named', 38),
    ('white-dress-shirt', 'Royal oxford dress shirt', 'premium', 'white', '#fcfcfb', 'classic', 'slim', 'chart', 89),
    ('white-dress-shirt', 'Stretch dress shirt', 'budget', 'white', '#f7f7f5', 'easy care', 'athletic', 'generic', 29),
    ('white-dress-shirt', 'Spread-collar dress shirt', 'mid', 'white', '#fafaf9', 'classic', 'extra slim', 'chart', 69),
    ('white-dress-shirt', 'Made-to-measure style dress shirt', 'premium', 'white', '#fdfdfc', 'tailored', 'tailored', 'chart', 79),
    # Chinos (65)
    ('chinos', 'Stretch chinos', 'mid', 'khaki', '#b8a27a', 'classic', 'slim', 'chart', 62),
    ('chinos', 'Garment-dyed chinos', 'mid', 'olive', '#5f6340', 'relaxed', 'regular', 'chart', 58),
    ('chinos', 'Tailored chinos', 'premium', 'stone', '#cfc4ae', 'tailored', 'relaxed', 'named', 78),
    ('chinos', 'Everyday chinos', 'budget', 'navy', '#263450', 'classic', 'straight', 'generic', 30),
    ('chinos', 'Flex chinos', 'budget', 'charcoal', '#3f4146', 'classic', 'athletic', 'named', 36),
    ('chinos', 'Twill chinos', 'mid', 'brown', '#5c4330', 'classic', 'tapered', 'chart', 55),
    ('chinos', 'Cotton chinos', 'premium', 'burgundy', '#5e2230', 'classic', 'slim', 'chart', 72),
    # Dark jeans (80)
    ('dark-jeans', 'Raw selvedge jeans', 'premium', 'indigo', '#1f2a44', 'classic', 'slim', 'chart', 96),
    ('dark-jeans', 'Rinse wash jeans', 'mid', 'dark indigo', '#1b243b', 'classic', 'straight', 'chart', 68),
    ('dark-jeans', 'Black-blue jeans', 'mid', 'deep blue', '#171d2e', 'modern', 'tapered', 'named', 62),
    ('dark-jeans', 'Stretch jeans', 'budget', 'dark indigo', '#202b45', 'classic', 'athletic', 'generic', 35),
    ('dark-jeans', 'Black jeans', 'mid', 'black', '#151518', 'modern', 'slim', 'chart', 64),
    ('dark-jeans', 'Five-pocket jeans', 'budget', 'indigo', '#243150', 'classic', 'regular', 'named', 40),
    ('dark-jeans', 'Japanese denim jeans', 'premium', 'indigo', '#1d2740', 'classic', 'tapered', 'chart', 110),
    # Dress shoes (150)
    ('dress-shoes', 'Cap-toe oxfords', 'premium', 'dark brown', '#3d2618', 'classic', 'regular', 'chart', 165),
    ('dress-shoes', 'Wide-fit cap-toe oxfords', 'mid', 'brown', '#5a3a24', 'classic', 'wide', 'chart', 128),
    ('dress-shoes', 'Calf leather cap-toe oxfords', 'mid', 'chocolate', '#4a2e20', 'classic', 'regular', 'named', 110),
    ('dress-shoes', 'Cap-toe oxfords', 'mid', 'black', '#121212', 'classic', 'regular', 'chart', 120),
    ('dress-shoes', 'Burnished cap-toe oxfords', 'premium', 'oxblood', '#4b1a1c', 'classic', 'regular', 'chart', 148),
    ('dress-shoes', 'Everyday cap-toe oxfords', 'budget', 'tan', '#a06a3c', 'classic', 'regular', 'generic', 75),
    ('dress-shoes', 'Goodyear-welted cap-toe oxfords', 'mid', 'dark brown', '#3a2416', 'classic', 'regular', 'named', 140),
    # White sneakers (90)
    ('white-sneakers', 'Leather court sneakers', 'premium', 'white', '#f7f7f5', 'minimal', 'regular', 'chart', 98),
    ('white-sneakers', 'Canvas low-tops', 'budget', 'white', '#f4f3ef', 'casual', 'regular', 'generic', 45),
    ('white-sneakers', 'Two-tone court sneakers', 'mid', 'white and grey', '#e3e3e1', 'minimal', 'regular', 'named', 84),
    ('white-sneakers', 'Minimal leather sneakers', 'mid', 'off-white', '#efeae0', 'minimal', 'regular', 'chart', 79),
    ('white-sneakers', 'Tennis sneakers', 'mid', 'white', '#fafaf8', 'classic', 'wide', 'chart', 70),
    ('white-sneakers', 'Vulcanised sneakers', 'budget', 'white', '#f6f6f4', 'casual', 'regular', 'named', 52),
    ('white-sneakers', 'Suede-trim court sneakers', 'premium', 'white and tan', '#ece6dc', 'minimal', 'regular', 'chart', 120),
    # Belt (40)
    ('belt', 'Smooth leather belt', 'mid', 'dark brown', '#3b2416', 'classic', 'regular', 'chart', 42),
    ('belt', 'Suede belt', 'mid', 'brown', '#6a4a31', 'textured', 'regular', 'named', 36),
    ('belt', 'Reversible belt', 'budget', 'brown and black', '#2b1d15', 'classic', 'regular', 'generic', 25),
    ('belt', 'Dress belt', 'premium', 'black', '#141414', 'classic', 'regular', 'chart', 55),
    ('belt', 'Leather belt', 'budget', 'tan', '#9c6a3d', 'casual', 'regular', 'chart', 22),
    ('belt', 'Stitched leather belt', 'mid', 'cognac', '#8a4b24', 'classic', 'regular', 'named', 38),
    ('belt', 'Bridle leather belt', 'premium', 'oxblood', '#4a1a1d', 'classic', 'regular', 'chart', 64),
]

TOP_SIZES = ['S', 'M', 'L', 'XL', 'XXL']
CHEST_ROOM = {'slim': 2, 'extra slim': 1.5, 'athletic': 3, 'tailored': 2, 'regular': 4, 'tall': 4, 'straight': 4, 'relaxed': 6, 'tapered': 3, 'wide': 4}
BODY_CHEST = [36, 40, 44, 48, 52]

def chart(piece, fit):
    if piece in ('white-tee', 'crewneck', 'oxford'):
        room = CHEST_ROOM.get(fit, 4)
        length = [28, 29, 30, 31, 32] if fit != 'tall' else [30, 31, 32, 33, 34]
        return {'columns': ['Size', 'Garment chest', 'Length'], 'rows': [[s, f'{c + room}', f'{l}'] for s, c, l in zip(TOP_SIZES, BODY_CHEST, length)]}
    if piece == 'white-dress-shirt':
        room = CHEST_ROOM.get(fit, 4)
        return {'columns': ['Neck', 'Sleeve', 'Garment chest'], 'rows': [[n, sl, f'{c + room}'] for n, sl, c in [('14.5', '32/33', 37), ('15', '32/33', 39), ('15.5', '33/34', 41), ('16', '34/35', 43), ('16.5', '34/35', 45), ('17', '35/36', 47)]]}
    if piece in ('chinos', 'dark-jeans'):
        leg = {'slim': 14.5, 'tapered': 14, 'straight': 16, 'athletic': 15, 'regular': 16.5, 'relaxed': 17.5}.get(fit, 16)
        return {'columns': ['Waist', 'Inseams', 'Leg opening'], 'rows': [[f'{w}', '30, 32, 34', f'{leg + (w - 30) * 0.1:.1f}'] for w in (28, 30, 32, 34, 36, 38, 40)]}
    if piece in ('dress-shoes', 'white-sneakers'):
        widths = 'D, E, EE' if fit == 'wide' else 'D'
        return {'columns': ['US size', 'Foot length', 'Widths'], 'rows': [[f'{s}', f'{9.25 + (s - 7) * 0.34:.1f}', widths] for s in (7, 8, 9, 10, 11, 12, 13)]}
    if piece == 'belt':
        return {'columns': ['Belt size', 'Fits trouser waist', 'Total length'], 'rows': [[f'{w + 2}', f'{w}', f'{w + 7}'] for w in (28, 30, 32, 34, 36, 38, 40)]}
    return None

def sizes(piece):
    if piece in ('white-tee', 'crewneck', 'oxford'):
        return TOP_SIZES
    if piece == 'white-dress-shirt':
        return ['14.5', '15', '15.5', '16', '16.5', '17']
    if piece in ('chinos', 'dark-jeans'):
        return [f'{w}x{l}' for w in (28, 30, 32, 34, 36, 38, 40) for l in (30, 32, 34)]
    if piece in ('dress-shoes', 'white-sneakers'):
        return [str(s) for s in range(7, 14)]
    return [str(w + 2) for w in (28, 30, 32, 34, 36, 38, 40)]

out = []
for n, (piece, name, tier, colour, hexv, style, fit, info, price) in enumerate(ITEMS, 1):
    item = {
        'id': f'l1-{n:03d}',
        'pieceId': piece,
        'name': name,
        'tier': tier,
        'colour': colour,
        'hex': hexv,
        'style': style,
        'fit': fit,
        'fitInfo': info,
        'sizes': sizes(piece),
        'price': price,
        'currency': 'USD',
        'example': True,
        'url': None,
    }
    if info == 'chart':
        item['sizeChart'] = chart(piece, fit)
    out.append(item)

doc = {
    'schema': 1,
    'level': 1,
    'source': 'example',
    'updated': '2026-12-16',
    'note': 'Example items for trying the app. Not real products; prices are made up.',
    'items': out,
}
path = pathlib.Path(__file__).resolve().parent.parent / 'catalog' / 'level1.json'
path.write_text(json.dumps(doc, indent=1) + '\n')
print(len(out), 'items written to', path)
