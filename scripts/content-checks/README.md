# Content checks

Run from the repo root after editing problem JSON.

```sh
# Render every statement, choice and solution through the problem page's own
# Markdown + KaTeX pipeline; prints KaTeX errors and TeX left unrendered.
node scripts/content-checks/check-problem-tex.mjs "$PWD" content/[1-4]_*/*.problems.json content/extra_problems.json

# Compare stored answers with each solution's \boxed{} answer and with the
# AoPS answer keys in content/problemBank/answer_keys.
python3 scripts/content-checks/check_answers.py "$PWD"
```

Known exceptions: `aime-2022-ii-8` and `aime-2023-i-15` have truncated TeX in
their scraped solutions. `amc8-2025-15`, `-21` and `-23` differ from the 2025
key file only because our choices are in a different order (the values were
checked by solving). `amc8-2025-22` is unverified: it needs the original figure.
