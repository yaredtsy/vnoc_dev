#!/bin/sh
# Rebuilds src/demo/pi/ from a real run of the `vnoc` CLI (plan/07-demo-data.md §4, until build.mjs exists).
# Usage: scripts/demo-data/capture.sh <path to a pi checkout at v1.8.0> <path to the pi film's tour .jsonl> [path to pi's page p2-execute-tool-calls.html]
# CLI: $VNOC, default .tools/vnoc-0.5.2/vnoc (plan/scroll-story-2/01 §5: pinned, 0.5.2 for `doc new --html`). Its directory goes first on PATH,
# so the TypeScript driver shipped beside it is the one used. Works on a throwaway copy; never touches the checkout.
set -eu
PI_SRC=$(cd "$1" && pwd)
TOUR=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
PAGE=$(cd "$(dirname "${3:-$ROOT/../vnoc-html-film/tools/media/demo/pages-pi/p2-execute-tool-calls.html}")" && pwd)/$(basename "${3:-p2-execute-tool-calls.html}")
OUT=$ROOT/src/demo/pi
VNOC=${VNOC:-$ROOT/.tools/vnoc-0.5.2/vnoc}
[ -x "$VNOC" ] || { echo "no vnoc at $VNOC (set VNOC, or install 0.5.2 into .tools/)" >&2; exit 1; }
PATH=$(dirname "$VNOC"):$PATH
export PATH
echo "using $(command -v vnoc): $(vnoc --version)"
vnoc doc new --help | grep -q -- '--html' || { echo "this vnoc has no doc new --html" >&2; exit 1; }
TMP=$(mktemp -d)
F=packages/agent/src/agent-loop.ts
N=$F::runLoop
X=$F::executeToolCalls

mkdir -p "$TMP/packages" "$OUT"
cp -R "$PI_SRC/packages/agent" "$TMP/packages/"
rm -rf "$TMP/packages/agent/node_modules"
cd "$TMP"
git init -q && git add -A && git commit -qm base

vnoc init >/dev/null
vnoc doc new "$N" --title "Why a cut-off reply fails its tool calls" >/dev/null
DOC=$(vnoc doc path "$N" | head -1)
ID=$(sed -n 's/^node: //p' "$DOC")
cat > "$DOC" <<EOF
---
node: $ID
hint: packages/agent/src/agent-loop.ts::runLoop
---
# Why a cut-off reply fails its tool calls

When the model stops because it hit the token limit (\`stopReason === "length"\`), every tool call in that reply may have truncated arguments. \`runLoop\` does not run them: it hands them to \`failToolCallsFromTruncatedMessage\`, which answers each one with an error result.

The model sees those errors on the next turn and can ask again with complete arguments.

**Before changing this:** a call run with half its arguments can write the wrong thing. Keep failing them unless the arguments can be validated first.
EOF

# pi's own page, attached as an HTML doc: V-NOC writes the frontmatter, the page goes under it
vnoc doc new "$X" --title "Sequential or parallel" --html --body-file "$PAGE" >/dev/null
DOCX=$(vnoc doc path "$X" | head -1)

cp packages/agent/src/agent-loop.ts "$OUT/agent-loop.ts.txt"
cp "$DOCX" "$OUT/doc-executeToolCalls.html"
printf '{"runLoop":"%s","executeToolCalls":"%s"}\n' "$DOC" "$DOCX" > "$OUT/doc-files.json"
cp "$DOC" "$OUT/doc-runLoop.md"
vnoc tree packages/agent/src/agent-loop.ts --json > "$OUT/tree.json"
vnoc calls "$N" --json > "$OUT/calls-runLoop.json"
vnoc calls "$X" --json > "$OUT/calls-executeToolCalls.json"
vnoc calls "$F::runAgentLoop" --json > "$OUT/calls-runAgentLoop.json"
vnoc calls "$F::executeToolCallsSequential" --json > "$OUT/calls-executeToolCallsSequential.json"
vnoc calls "$N" > "$OUT/calls-runLoop.txt"
{
  echo '$ vnoc find runLoop kind:fn'; vnoc find runLoop kind:fn; echo
  echo "\$ vnoc show $N"; vnoc show "$N" | head -14; echo '  …'; echo
  echo "\$ vnoc doc read $N"; vnoc doc read "$N"
} > "$OUT/terminal.txt" 2>&1
[ "$TOUR" = "$OUT/tour.jsonl" ] || cp "$TOUR" "$OUT/tour.jsonl"
cp "$PI_SRC/LICENSE" "$OUT/LICENSE-pi"
echo "wrote $OUT (doc path in the data module must match: $DOC)"
rm -rf "$TMP"
