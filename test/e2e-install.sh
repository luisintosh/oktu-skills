#!/usr/bin/env bash
set -euo pipefail

# e2e for the built product (dist/product) laid out the way `npx skills add` installs it. No network unless
# E2E_NPX_SKILLS=1.

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PRODUCT="${REPO_ROOT}/dist/product"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

pass=0
fail=0

ok() { pass=$((pass + 1)); printf 'ok   - %s\n' "$1"; }
bad() { fail=$((fail + 1)); printf 'FAIL - %s\n' "$1"; }

assert_file_exists() {
  if [[ -f "$1" ]]; then ok "$2"; else bad "$2 (missing: $1)"; fi
}

assert_eq() {
  if [[ "$1" == "$2" ]]; then ok "$3"; else bad "$3 (expected [$2], got [$1])"; fi
}

SKILLS=(solo-plan solo-code solo-review solo-ship solo-feedback solo-guardrails solo-wireframe solo-explain solo-epic)

# 0. build output: the product holds the skills, README.md, LICENSE and assets/, and the skills are Markdown only
(cd "$REPO_ROOT" && pnpm run build >/dev/null)
assert_eq "$(find "$PRODUCT" -mindepth 1 -maxdepth 1 -exec basename {} \; | LC_ALL=C sort | tr '\n' ' ')" "LICENSE README.md assets skills " "dist/product holds only what master ships"
assert_eq "$(find "${PRODUCT}/skills" -mindepth 1 -maxdepth 1 -type d -exec basename {} \; | LC_ALL=C sort | tr '\n' ' ')" "$(printf '%s\n' "${SKILLS[@]}" | LC_ALL=C sort | tr '\n' ' ')" "exactly the nine skills are built"
for skill in "${SKILLS[@]}"; do
  assert_file_exists "${PRODUCT}/skills/${skill}/SKILL.md" "${skill} skill built"
done
assert_eq "$(find "${PRODUCT}/skills" -type f ! -name '*.md' | wc -l | tr -d ' ')" "0" "skills bundle no script"
if grep -rq '^model:' "${PRODUCT}/skills"; then bad "skills carry no model"; else ok "skills carry no model"; fi
if grep -rqE 'solodev(-cli)?(\.mjs)? (probe|status|check|approve|proof|init)' "${PRODUCT}/skills"; then
  bad "no skill calls the retired solodev CLI"
else
  ok "no skill calls the retired solodev CLI"
fi

# 1. every skill links only references it ships
for skill in "${SKILLS[@]}"; do
  dir="${PRODUCT}/skills/${skill}"
  missing=""
  while IFS= read -r ref; do
    [[ -f "${dir}/${ref}" ]] || missing="${missing} ${ref}"
  done < <(grep -oE '\]\(references/[A-Za-z0-9._-]+\)' "${dir}/SKILL.md" | sed -E 's/^\]\((.*)\)$/\1/' | sort -u)
  assert_eq "${missing}" "" "${skill} links only references it ships"
done

# 2. optional: the real `npx skills add` from the built product (needs network)
if [[ "${E2E_NPX_SKILLS:-}" == "1" ]]; then
  NPX_TARGET="${WORK}/npx-consumer"
  mkdir -p "$NPX_TARGET"
  (cd "$NPX_TARGET" && git init -q)
  (cd "$NPX_TARGET" && npx -y skills add "$PRODUCT" -y --copy -a claude-code >/dev/null 2>&1)
  for skill in "${SKILLS[@]}"; do
    assert_file_exists "${NPX_TARGET}/.claude/skills/${skill}/SKILL.md" "npx skills add installs ${skill}"
  done
else
  ok "npx skills add (skipped: set E2E_NPX_SKILLS=1)"
fi

echo ""
echo "${pass} passed, ${fail} failed"
[[ $fail -eq 0 ]]
