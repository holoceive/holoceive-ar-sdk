#!/usr/bin/env bash
# macOS only. Generates examples/ios/QuickStart.xcodeproj from examples/ios/project.yml with XcodeGen, resolves the
# Swift package, builds the example for the iOS simulator and commits the project, so that the example opens in
# Xcode without installing a generator.
#   tools/ios-xcodeproj.sh                      generate, build against the released package, commit
#   tools/ios-xcodeproj.sh --no-commit          generate and build only
#   tools/ios-xcodeproj.sh --local-package DIR  build against a local checkout of this repository (never committed)
set -euo pipefail

commit=1
local_pkg=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --no-commit) commit=0; shift ;;
    --local-package) local_pkg="$2"; commit=0; shift 2 ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done

[[ "$(uname -s)" == "Darwin" ]] || { echo "This step needs macOS with Xcode." >&2; exit 1; }
for tool in xcodegen xcodebuild git; do
  command -v "$tool" > /dev/null || { echo "$tool is not installed (XcodeGen: brew install xcodegen)." >&2; exit 1; }
done

repo="$(cd "$(dirname "$0")/.." && pwd)"
ios="$repo/examples/ios"
cd "$ios"

spec="project.yml"
if [[ -n "$local_pkg" ]]; then
  spec="$(mktemp "$ios/project.local.XXXXXX.yml")"
  trap 'rm -f "$spec"' EXIT
  abs="$(cd "$local_pkg" && pwd)"
  sed -e "s#^    url: https://github.com/holoceive/holoceive-ar-sdk\$#    path: $abs#" -e '/^    exactVersion:/d' project.yml > "$spec"
fi

xcodegen generate --spec "$spec" --project "$ios"
xcodebuild -project QuickStart.xcodeproj -scheme QuickStart -resolvePackageDependencies
xcodebuild -project QuickStart.xcodeproj -scheme QuickStart -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath "$repo/out/ios-derived" CODE_SIGNING_ALLOWED=NO build

if [[ "$commit" == 1 ]]; then
  version="$(cat "$repo/VERSION")"
  git -C "$repo" add examples/ios/QuickStart.xcodeproj
  git -C "$repo" commit -m "iOS example: Xcode project generated from project.yml for $version"
  echo "Committed examples/ios/QuickStart.xcodeproj."
else
  echo "Built; nothing committed."
fi
