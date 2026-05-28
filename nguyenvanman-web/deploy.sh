#!/bin/bash
# Script deploy tự động cho nguyenvanman.com
# Tạo bởi Claude — sau khi chạy xong nhớ xoá file này (đã chứa token)

set -e

TOKEN="vcp_38ePA3VY1BJqxA5mxIDlRpiZcy15RsN5GrOEPPvSAfRAabkmBt1IMOcf"
DOMAIN="nguyenvanman.com"
PROJECT="nguyenvanman"

# Chuyển vào đúng thư mục chứa index.html
cd "$(dirname "$0")"

echo ""
echo "=========================================="
echo "BƯỚC 1/4: Kiểm tra Node.js"
echo "=========================================="
if ! command -v node &> /dev/null; then
  echo "Bạn chưa cài Node.js. Vui lòng tải tại https://nodejs.org rồi chạy lại."
  exit 1
fi
echo "Node.js: $(node -v) ✓"

echo ""
echo "=========================================="
echo "BƯỚC 2/4: Cài Vercel CLI (nếu chưa có)"
echo "=========================================="
if ! command -v vercel &> /dev/null; then
  echo "Đang cài Vercel CLI..."
  npm install -g vercel --silent 2>/dev/null || sudo npm install -g vercel --silent
fi
echo "Vercel CLI: $(vercel --version) ✓"

echo ""
echo "=========================================="
echo "BƯỚC 3/4: Deploy index.html lên Vercel"
echo "=========================================="
# Deploy production, dùng token, tự đồng ý mọi prompt
DEPLOY_OUTPUT=$(vercel --prod --token="$TOKEN" --yes --name="$PROJECT" 2>&1)
echo "$DEPLOY_OUTPUT"
DEPLOY_URL=$(echo "$DEPLOY_OUTPUT" | grep -Eo 'https://[a-z0-9-]+\.vercel\.app' | tail -1)
echo ""
echo "✓ Đã deploy tại: $DEPLOY_URL"

echo ""
echo "=========================================="
echo "BƯỚC 4/4: Thêm domain $DOMAIN"
echo "=========================================="
vercel domains add "$DOMAIN" "$PROJECT" --token="$TOKEN" 2>&1 || true
vercel domains add "www.$DOMAIN" "$PROJECT" --token="$TOKEN" 2>&1 || true
vercel domains inspect "$DOMAIN" --token="$TOKEN" 2>&1 | head -40

echo ""
echo "=========================================="
echo "✅ XONG PHẦN VERCEL"
echo "=========================================="
echo ""
echo "Bây giờ vào AIDA (us.cloudlogin.co) thêm 2 dòng DNS này:"
echo ""
echo "Type   Name   Value                    TTL"
echo "A      @      76.76.21.21              3600"
echo "CNAME  www    cname.vercel-dns.com     3600"
echo ""
echo "Sau khi thêm xong, chờ 5-15 phút rồi mở https://$DOMAIN"
echo ""
echo "⚠️  XOÁ FILE deploy.sh NÀY ngay sau khi xong (chứa token)"
