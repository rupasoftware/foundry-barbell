"""Create the site's subset from a Material Design Icons filled WOFF2 file."""
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
names = set()
for file in (root / 'src').rglob('*'):
    if file.suffix not in {'.vue', '.js'}:
        continue
    source = file.read_text(encoding='utf-8')
    names.update(re.findall(r"(?:trackIcon|icon): '([a-z_]+)'", source))
    names.update(re.findall(r'class="[^"]*material-icons[^"]*"[^>]*>([a-z_]+)<', source))
    if 'material-icons' in source:
        names.update(re.findall(r"'([a-z_]+)'(?=\s*[:}]\s*['}]?)", source))

source_font = TTFont(sys.argv[1], recalcTimestamp=False)
glyphs = source_font.getBestCmap()
characters = {glyph: chr(codepoint) for codepoint, glyph in glyphs.items() if chr(codepoint) in 'abcdefghijklmnopqrstuvwxyz_'}
found = set()
for lookup in source_font['GSUB'].table.LookupList.Lookup:
    for table in lookup.SubTable:
        if not hasattr(table, 'ligatures'):
            continue
        for first, ligatures in list(table.ligatures.items()):
            selected = []
            for ligature in ligatures:
                name = ''.join(characters.get(glyph, '?') for glyph in [first, *ligature.Component])
                if name in names:
                    selected.append(ligature)
                    found.add(name)
            if selected:
                table.ligatures[first] = selected
            else:
                del table.ligatures[first]

# The mobile menu chooses its icon from a conditional expression.
expected = {'menu', 'close', 'send', 'assignment', 'check_circle', 'directions_bike', 'fitness_center'}
if not expected <= found:
    raise ValueError(f'Missing icon ligatures: {expected - found}')

options = subset.Options()
options.layout_features = ['liga', 'rlig']
font_subset = subset.Subsetter(options=options)
font_subset.populate(text=''.join(sorted(found)))
font_subset.subset(source_font)
source_font.flavor = 'woff2'
source_font.save(root / 'src/shared/assets/material-icons.woff2')
print(', '.join(sorted(found)))
