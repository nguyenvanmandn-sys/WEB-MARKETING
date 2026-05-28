#!/bin/bash
# Deploy nguyenvanman.com lên Vercel
# Path gốc của project có dấu tiếng Việt nên rsync sang ~/shoptao-web (path sạch) trước
set -e

SRC="/Users/apple/Documents/MARKETING AGENT/Thiết kế website/Thiết kế Website/WEB/"
DST="$HOME/shoptao-web"

echo "=== Sync file ==="
rsync -av --delete --exclude=.vercel --exclude=.env.local "$SRC" "$DST/"

echo ""
echo "=== Deploy lên Vercel project nguyenvanman ==="
cd "$DST"
vercel --prod

echo ""
echo "=========================================="
echo "✅ XONG"
echo "=========================================="
echo ""
echo "Mở Chrome ẩn danh (Cmd+Shift+N) test bản mới:"
echo "  https://nguyenvanman.com"
echo "  https://nguyenvanman.com/san-pham"
echo "  https://nguyenvanman.com/dich-vu"
