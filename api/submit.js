// Vercel Serverless Function — nhận form từ web, ghi vào Lark Base (Wiki)
// Env vars: LARK_APP_ID, LARK_APP_SECRET, LARK_WIKI_TOKEN, LARK_TABLE_ID (Tư vấn), LARK_TABLE_ID_GIFT (Quà tặng), LARK_TABLE_ID_SHIPPER (Shipper)

const LARK_DOMAIN = process.env.LARK_DOMAIN || 'open.larksuite.com';

const needMap = {
  'tu-van-san-pham': 'Tư vấn sản phẩm',
  'tu-van-sua-chua': 'Tư vấn sửa chữa',
  'hoi-dap': 'Hỏi đáp hướng dẫn',
};

// Tạo mã voucher 6 ký tự ngẫu nhiên (loại chữ dễ nhầm O, I, 0, 1)
function generateVoucherCode(prefix) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = prefix + '-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// Upload file lên Lark Drive, trả về file_token để attach vào Base
async function uploadFileToLarkDrive({ accessToken, appToken, fileBuffer, fileName, fileSize }) {
  const formData = new FormData();
  formData.append('file_name', fileName);
  formData.append('parent_type', 'bitable_file');
  formData.append('parent_node', appToken);
  formData.append('size', String(fileSize));
  formData.append('file', new Blob([fileBuffer]), fileName);

  const uploadRes = await fetch(
    `https://${LARK_DOMAIN}/open-apis/drive/v1/medias/upload_all`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: formData,
    }
  );
  const uploadData = await uploadRes.json();
  if (uploadData.code !== 0 || !uploadData.data || !uploadData.data.file_token) {
    throw new Error('upload_failed: ' + JSON.stringify(uploadData));
  }
  return uploadData.data.file_token;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const {
      form_type = 'tuvan',
      name = '', phone = '', email = '', need = '', note = '', source = '',
      file_base64 = '', file_name = '', file_type = ''
    } = body;

    const APP_ID = process.env.LARK_APP_ID;
    const APP_SECRET = process.env.LARK_APP_SECRET;
    const WIKI_TOKEN = process.env.LARK_WIKI_TOKEN;

    if (!APP_ID || !APP_SECRET || !WIKI_TOKEN) {
      return res.status(500).json({ ok: false, error: 'Chưa cấu hình env vars trên Vercel' });
    }

    // ===== Chọn TABLE_ID + FIELDS theo form_type =====
    let TABLE_ID, fields, voucherCode = null, needFileUpload = false;

    if (form_type === 'shipper') {
      // Hardcode để bỏ qua env var (anh Mẫn chưa add được trên Vercel)
      TABLE_ID = process.env.LARK_TABLE_ID_SHIPPER || 'tblcHSIxfLTTkErC';
      if (!email) {
        return res.status(400).json({ ok: false, error: 'Thiếu email' });
      }
      voucherCode = generateVoucherCode('SHIPPER');
      needFileUpload = !!file_base64;
      // Bảng Shipper chỉ có 3 cột: Email, Hình ảnh (Attachment), Mã Voucher
      fields = {
        'Email': String(email),
        'Mã Voucher': voucherCode,
      };
    } else if (form_type === 'gift') {
      TABLE_ID = process.env.LARK_TABLE_ID_GIFT;
      if (!TABLE_ID) return res.status(500).json({ ok: false, error: 'Chưa cấu hình LARK_TABLE_ID_GIFT' });
      if (!name || !email) {
        return res.status(400).json({ ok: false, error: 'Thiếu họ tên hoặc email' });
      }
      fields = {
        'Họ Tên': String(name),
        'Email': String(email),
        'Ngày Tháng': Date.now(),
      };
    } else {
      TABLE_ID = process.env.LARK_TABLE_ID;
      if (!TABLE_ID) return res.status(500).json({ ok: false, error: 'Chưa cấu hình LARK_TABLE_ID' });
      if (!name && !phone) {
        return res.status(400).json({ ok: false, error: 'Thiếu họ tên và số điện thoại' });
      }
      fields = {
        'Họ Tên': String(name),
        'Số Điện Thoại': String(phone),
        'Nhu cầu': needMap[need] || (need || ''),
        'Mô tả': String(note),
        'Thời gian': Date.now(),
        'Nguồn': String(source || 'Form Tư vấn · nguyenvanman.com'),
      };
    }

    // ===== Bước 1: tenant_access_token =====
    const tokenRes = await fetch(
      `https://${LARK_DOMAIN}/open-apis/auth/v3/tenant_access_token/internal`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app_id: APP_ID, app_secret: APP_SECRET }),
      }
    );
    const tokenData = await tokenRes.json();
    if (tokenData.code !== 0 || !tokenData.tenant_access_token) {
      console.error('[Lark] token error:', tokenData);
      return res.status(502).json({ ok: false, stage: 'token', detail: tokenData });
    }
    const accessToken = tokenData.tenant_access_token;

    // ===== Bước 2: wiki_token → obj_token (app_token của Base) =====
    const wikiRes = await fetch(
      `https://${LARK_DOMAIN}/open-apis/wiki/v2/spaces/get_node?token=${WIKI_TOKEN}&obj_type=wiki`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const wikiData = await wikiRes.json();
    if (wikiData.code !== 0 || !wikiData.data || !wikiData.data.node || !wikiData.data.node.obj_token) {
      console.error('[Lark] wiki error:', wikiData);
      return res.status(502).json({ ok: false, stage: 'wiki_resolve', detail: wikiData });
    }
    const appToken = wikiData.data.node.obj_token;

    // ===== Bước 3 (chỉ shipper): Upload file lên Lark Drive =====
    let uploadErrorDetail = null;
    if (needFileUpload) {
      try {
        const fileBuffer = Buffer.from(file_base64, 'base64');
        const fileName = file_name || ('upload-' + Date.now() + '.bin');
        const fileToken = await uploadFileToLarkDrive({
          accessToken,
          appToken,
          fileBuffer,
          fileName,
          fileSize: fileBuffer.length,
        });
        fields['Hình ảnh'] = [{ file_token: fileToken }];
        console.log('[Lark] uploaded file, token:', fileToken);
      } catch (uploadErr) {
        uploadErrorDetail = String(uploadErr);
        console.error('[Lark] upload error:', uploadErr);
        // Vẫn tiếp tục tạo record dù upload thất bại
      }
    }

    // ===== Bước 4: Tạo record =====
    const recordRes = await fetch(
      `https://${LARK_DOMAIN}/open-apis/bitable/v1/apps/${appToken}/tables/${TABLE_ID}/records`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ fields }),
      }
    );
    const recordData = await recordRes.json();
    if (recordData.code !== 0) {
      console.error('[Lark] record error:', recordData);
      return res.status(502).json({ ok: false, stage: 'create_record', detail: recordData, form_type });
    }

    const response = { ok: true, form_type };
    if (voucherCode) response.voucher_code = voucherCode;
    if (uploadErrorDetail) response.upload_warning = uploadErrorDetail;
    return res.status(200).json(response);
  } catch (err) {
    console.error('[submit] Exception:', err);
    return res.status(500).json({ ok: false, error: 'Lỗi server', detail: String(err) });
  }
};
