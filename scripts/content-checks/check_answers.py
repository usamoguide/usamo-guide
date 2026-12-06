"""Cross-check stored answers: solution's own \\boxed{} and the repo's AoPS answer keys."""
import json, glob, re, sys, os, collections
ROOT = sys.argv[1]
keys = {}
for f in glob.glob(os.path.join(ROOT, 'content/problemBank/answer_keys/*_answers.txt')):
    contest = os.path.basename(f).replace('_answers.txt', '')
    for m in re.finditer(r'Problem\s+(\d+):\s*([A-E])', open(f).read()):
        keys[(contest, int(m.group(1)))] = m.group(2)

def contest_of(p):
    m = re.match(r'(amc8|ajhsme)-(\d{4})-(\d+)$', p['uniqueId'])
    if m:
        return (f"{m.group(2)} {'AMC 8' if m.group(1)=='amc8' else 'AJHSME'}", int(m.group(3)))
    return None

def boxed(md):
    out = []
    for m in re.finditer(r'\\boxed\s*\{', md or ''):
        i = j = m.end(); depth = 1
        while j < len(md) and depth:
            depth += {'{': 1, '}': -1}.get(md[j], 0); j += 1
        out.append(md[i:j-1])
    return out

def letter_in(s):
    m = re.search(r'\(\s*([A-E])\s*\)', s) or re.search(r'\\textbf\{\s*\(?([A-E])\)?', s) or re.fullmatch(r'\s*\\?(?:text\{)?([A-E])\}?\s*', s)
    return m.group(1) if m else None

rows = []; stats = collections.Counter()
files = glob.glob(os.path.join(ROOT, 'content/[1-4]_*/*.problems.json')) + [os.path.join(ROOT, 'content/extra_problems.json')]
for f in files:
    for v in json.load(open(f)).values():
        if not isinstance(v, list): continue
        for p in v:
            it = isinstance(p, dict) and p.get('interaction')
            if not isinstance(it, dict): continue
            sol = (p.get('solutionReveal') or {}).get('markdown') or ''
            rel = os.path.relpath(f, ROOT)
            if it.get('type') == 'mcq':
                stats['mcq'] += 1
                L = 'ABCDE'[it['correctIndex']] if 0 <= it.get('correctIndex', -1) < 5 else '?'
                key = contest_of(p)
                if key and key in keys:
                    stats['mcq_keyed'] += 1
                    if keys[key] != L:
                        rows.append(dict(kind='mcq-key', id=p['uniqueId'], file=rel, stored=L, expected=keys[key]))
                for b in boxed(sol)[-1:]:
                    lb = letter_in(b)
                    if lb:
                        stats['mcq_boxed'] += 1
                        if lb != L:
                            rows.append(dict(kind='mcq-boxed', id=p['uniqueId'], file=rel, stored=L, expected=lb))
            elif it.get('type') == 'integer':
                stats['int'] += 1
                bs = [re.sub(r'[\s{}]|\\text|\\textbf|\\mathbf|\\,', '', b) for b in boxed(sol)]
                nums = [b for b in bs if re.fullmatch(r'-?\d+', b)]
                if nums:
                    stats['int_boxed'] += 1
                    if all(int(n) != int(it['correct']) for n in nums):
                        rows.append(dict(kind='int-boxed', id=p['uniqueId'], file=rel, stored=it['correct'], expected='/'.join(nums)))
print(dict(stats)); print('mismatches', len(rows))
for r in rows: print(r['kind'], r['id'], r['file'], 'stored', r['stored'], 'expected', r['expected'])
if os.environ.get('OUT'): json.dump(rows, open(os.environ['OUT'], 'w'), indent=1)
