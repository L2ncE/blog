#!/bin/sh
set -eu

ZOLA_VERSION="${ZOLA_VERSION:-0.22.1}"

if command -v zola >/dev/null 2>&1; then
  INSTALLED="$(zola --version 2>/dev/null | awk '{print $2}')"
  if [ "$INSTALLED" = "$ZOLA_VERSION" ]; then
    exec zola build
  fi
fi

if [ -x "${HOME}/.local/bin/zola" ]; then
  INSTALLED="$("${HOME}/.local/bin/zola" --version 2>/dev/null | awk '{print $2}')"
  if [ "$INSTALLED" = "$ZOLA_VERSION" ]; then
    exec "${HOME}/.local/bin/zola" build
  fi
fi

ARCH="$(uname -m)"
case "$ARCH" in
  x86_64|amd64) TARGET="x86_64-unknown-linux-musl" ;;
  aarch64|arm64) TARGET="aarch64-unknown-linux-gnu" ;;
  *)
    echo "Unsupported architecture: $ARCH" >&2
    exit 1
    ;;
esac

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

TARBALL="zola-v${ZOLA_VERSION}-${TARGET}.tar.gz"
URL="https://github.com/getzola/zola/releases/download/v${ZOLA_VERSION}/${TARBALL}"

curl -fsSL "$URL" -o "${TMP_DIR}/${TARBALL}"
tar -xzf "${TMP_DIR}/${TARBALL}" -C "$TMP_DIR"
"${TMP_DIR}/zola" build
