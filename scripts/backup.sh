#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${PGSERVICE:?Configure o serviço libpq com TLS e pgpass}"
: "${AGE_RECIPIENT:?Informe a chave pública age}"
: "${BACKUP_DIR:?Informe o diretório externo}"
: "${STORAGE_REMOTE:?Configure o remote S3 do Storage}"
: "${ARCHIVE_REMOTE:?Configure destino rclone crypt independente}"
mkdir -p "$BACKUP_DIR"
target="$BACKUP_DIR/pjr-$(date -u +%Y%m%dT%H%M%SZ).dump.age"
tmp=$(mktemp "$BACKUP_DIR/.partial.XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
pg_dump --no-password --format=custom --no-owner --no-acl | age -r "$AGE_RECIPIENT" > "$tmp"
test -s "$tmp"
mv -n "$tmp" "$target"
sha256sum "$target" > "$target.sha256"

archive="$ARCHIVE_REMOTE/$(basename "$target" .dump.age)"
for bucket in media documents; do
  rclone copy "$STORAGE_REMOTE/$bucket" "$archive/$bucket"
  rclone check "$STORAGE_REMOTE/$bucket" "$archive/$bucket" --download
done
rclone copyto "$target" "$archive/database.dump.age"
rclone copyto "$target.sha256" "$archive/database.sha256"
