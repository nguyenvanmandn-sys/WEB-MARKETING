#!/bin/bash
# Deploy lại sau khi thêm trang /cafe
set -e

TOKEN="vcp_38ePA3VY1BJqxA5mxIDlRpiZcy15RsN5GrOEPPvSAfRAabkmBt1IMOcf"
cd "$(dirname "$0")"

echo "=== Deploy lại lên Vercel ==="
vercel --prod --token="$TOKEN" --yes 2>&1

echo ""
echo "=== Xong ==="
echo "Sau 30 giây, mở:"
echo "  https://nguyenvanman.com         (trang chính)"
echo "  https://nguyenvanman.com/cafe    (trang mới)"
echo "  https://nguyenvanman.vercel.app/cafe   (URL Vercel)"
