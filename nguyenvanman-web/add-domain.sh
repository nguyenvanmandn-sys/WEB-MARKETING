#!/bin/bash
# Thêm domain nguyenvanman.com vào project Vercel qua API
set -e

TOKEN="vcp_38ePA3VY1BJqxA5mxIDlRpiZcy15RsN5GrOEPPvSAfRAabkmBt1IMOcf"
PROJECT="nguyenvanman"
DOMAIN="nguyenvanman.com"

echo ""
echo "=========================================="
echo "Thêm $DOMAIN vào project $PROJECT"
echo "=========================================="

# Lấy team/scope ID (cần cho API call)
echo ""
echo "→ Lấy thông tin tài khoản..."
TEAM_INFO=$(curl -sS -H "Authorization: Bearer $TOKEN" "https://api.vercel.com/v2/teams" 2>&1)
TEAM_ID=$(echo "$TEAM_INFO" | grep -Eo '"id":"team_[a-zA-Z0-9]+"' | head -1 | sed 's/.*"\(team_[a-zA-Z0-9]*\)".*/\1/')

if [ -z "$TEAM_ID" ]; then
  echo "  Dùng personal account"
  SCOPE=""
else
  echo "  Team ID: $TEAM_ID"
  SCOPE="?teamId=$TEAM_ID"
fi

# Thêm domain chính
echo ""
echo "→ Thêm $DOMAIN..."
RESULT1=$(curl -sS -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"$DOMAIN\"}" \
  "https://api.vercel.com/v10/projects/$PROJECT/domains$SCOPE")
echo "$RESULT1" | head -c 500
echo ""

# Thêm www.
echo ""
echo "→ Thêm www.$DOMAIN..."
RESULT2=$(curl -sS -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"www.$DOMAIN\"}" \
  "https://api.vercel.com/v10/projects/$PROJECT/domains$SCOPE")
echo "$RESULT2" | head -c 500
echo ""

# Kiểm tra cấu hình
echo ""
echo "=========================================="
echo "Trạng thái DNS"
echo "=========================================="
curl -sS -H "Authorization: Bearer $TOKEN" \
  "https://api.vercel.com/v6/domains/$DOMAIN/config$SCOPE" | head -c 800
echo ""

echo ""
echo "=========================================="
echo "✅ XONG"
echo "=========================================="
echo ""
echo "Bây giờ vào AIDA (us.cloudlogin.co) → DNS Zone Editor cho nguyenvanman.com"
echo "Thêm 2 record sau (xoá A/CNAME cũ nếu trỏ về hosting khác):"
echo ""
echo "  Type   Name   Value                    TTL"
echo "  A      @      76.76.21.21              3600"
echo "  CNAME  www    cname.vercel-dns.com     3600"
echo ""
echo "GIỮ NGUYÊN các record MX (email) và TXT (SPF/DKIM/verify) nếu có."
echo ""
echo "Sau khi thêm xong, chờ 5-30 phút rồi mở https://$DOMAIN"
