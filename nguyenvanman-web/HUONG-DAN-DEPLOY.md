# Hướng dẫn đẩy web lên Vercel và nối với tên miền nguyenvanman.com

Tài liệu này hướng dẫn bạn 3 việc theo thứ tự:

1. Đẩy file `index.html` lên Vercel (cách nhanh nhất, không cần GitHub)
2. Thêm tên miền `nguyenvanman.com` vào Vercel
3. Cấu hình DNS ở AIDA (us.cloudlogin.co) để tên miền trỏ về Vercel

Toàn bộ quá trình mất khoảng 15 đến 30 phút. DNS có thể mất vài phút đến vài giờ để cập nhật toàn cầu.

---

## PHẦN 1. Đẩy web lên Vercel bằng Vercel CLI (nhanh nhất với 1 file HTML)

Vercel không cho kéo thả thẳng vào trình duyệt. Cách đơn giản nhất khi bạn chỉ có 1 file HTML là dùng Vercel CLI. Làm 1 lần duy nhất, các lần sau chỉ cần 1 dòng lệnh.

### Bước 1.1 Cài Node.js (nếu chưa có)

Mở Terminal trên Mac và gõ:

```
node -v
```

Nếu hiện ra số phiên bản như `v20.x.x` là đã có. Nếu báo `command not found`, vào trang sau tải về và cài:

```
https://nodejs.org/
```

Chọn bản LTS, cài như app bình thường, xong mở lại Terminal.

### Bước 1.2 Cài Vercel CLI

Trong Terminal gõ:

```
npm install -g vercel
```

Nếu báo lỗi quyền, gõ:

```
sudo npm install -g vercel
```

Sau đó nhập mật khẩu Mac.

### Bước 1.3 Đăng nhập Vercel

Trong Terminal gõ:

```
vercel login
```

Chọn `Continue with Email`, nhập email bạn đã đăng ký Vercel (cùng email tài khoản `bzjhr7yzgk-5568` đang hiển thị trên màn hình), kiểm tra hộp thư và bấm xác nhận trong email.

### Bước 1.4 Vào đúng thư mục dự án

Trong Terminal, gõ lệnh sau để vào thư mục web vừa được tạo trong folder bạn đã chọn:

```
cd "/Users/apple/Documents/MARKETING AGENT/Thiết kế website/Thiết kế Website/nguyenvanman-web"
```

Kiểm tra có 2 file `index.html` và `vercel.json`:

```
ls
```

### Bước 1.5 Deploy

Gõ:

```
vercel
```

Vercel sẽ hỏi vài câu, trả lời như sau:

```
? Set up and deploy "~/.../nguyenvanman-web"? → Y
? Which scope do you want to deploy to? → chọn tài khoản của bạn (bzjhr7yzgk-5568)
? Link to existing project? → N
? What's your project's name? → nguyenvanman   (hoặc tên bạn muốn)
? In which directory is your code located? → ./
```

Nếu được hỏi build settings, để mặc định và nhấn Enter qua từng câu. Vercel tự nhận đây là static site.

Sau vài giây hiện ra link kiểu `https://nguyenvanman-xxx.vercel.app`. Mở thử trong trình duyệt, nếu thấy web hiển thị đúng là đã deploy thành công.

### Bước 1.6 Đưa lên production

Lần đầu Vercel đẩy lên môi trường preview. Để gắn tên miền chính chủ, gõ thêm:

```
vercel --prod
```

Sau đó bạn có link `https://nguyenvanman.vercel.app` (hoặc tên project bạn đặt).

---

## PHẦN 2. Thêm tên miền nguyenvanman.com vào Vercel

### Bước 2.1 Mở Dashboard Vercel

Vào trang Vercel, bấm vào project `nguyenvanman` vừa tạo.

### Bước 2.2 Vào mục Domains

Trong project, bấm `Settings` ở thanh trên cùng, rồi bấm `Domains` ở cột trái.

### Bước 2.3 Thêm domain

Ở ô nhập, gõ:

```
nguyenvanman.com
```

Nhấn `Add`. Vercel sẽ tự thêm cả `www.nguyenvanman.com` cùng lúc, đồng thời đề xuất một trong hai cách:

- Cách A. Đổi nameserver sang Vercel (Vercel quản lý toàn bộ DNS)
- Cách B. Giữ DNS ở AIDA, chỉ thêm A record và CNAME (khuyến nghị cho người mới)

Tài liệu này hướng dẫn theo Cách B vì bạn đang dùng AIDA quản lý DNS.

### Bước 2.4 Ghi lại các giá trị Vercel yêu cầu

Vercel sẽ hiện 2 dòng cần đưa vào DNS của AIDA, thường như sau:

```
Type    Name    Value
A       @       76.76.21.21
CNAME   www     cname.vercel-dns.com
```

Giữ tab này mở, sang phần 3.

---

## PHẦN 3. Cấu hình DNS ở AIDA Host Control Panel

### Bước 3.1 Đăng nhập AIDA

Mở `https://us.cloudlogin.co/` và đăng nhập tài khoản của bạn.

### Bước 3.2 Tìm mục quản lý DNS

Tuỳ giao diện AIDA, mục DNS có thể tên là một trong các tên sau, bạn tìm và bấm vào:

- `Domain` rồi `DNS Zone Editor`
- `Domains` rồi `Manage DNS` cho domain `nguyenvanman.com`
- `DNS` rồi `Zone Editor`

Nếu khó tìm, bấm vào tên miền `nguyenvanman.com` trong danh sách, sẽ thấy nút quản lý DNS.

### Bước 3.3 Xoá hoặc sửa các bản ghi cũ trỏ về hosting cũ

Tìm các dòng:

- `A` record với Name là `@` (hoặc `nguyenvanman.com`)
- `CNAME` record với Name là `www`

Nếu chúng đang trỏ về IP khác hoặc tên miền khác, hãy xoá hoặc sửa.

Lưu ý: KHÔNG xoá các bản ghi `MX` (email) nếu bạn đang dùng email tên miền, và KHÔNG xoá các bản ghi `TXT` của SPF, DKIM, Google verification.

### Bước 3.4 Thêm A record cho domain gốc

Bấm `Add Record` hoặc `Thêm bản ghi`, chọn:

```
Type:  A
Name:  @           (một số panel hiện là nguyenvanman.com)
Value: 76.76.21.21
TTL:   3600        (hoặc để mặc định)
```

Bấm `Save` hoặc `Add`.

### Bước 3.5 Thêm CNAME record cho www

Bấm `Add Record` lần nữa, chọn:

```
Type:  CNAME
Name:  www
Value: cname.vercel-dns.com
TTL:   3600
```

Bấm `Save`.

Lưu ý: phần Value có dấu chấm cuối hay không tuỳ panel, AIDA thường tự thêm. Nếu báo lỗi, thử bỏ dấu chấm cuối.

### Bước 3.6 Quay lại Vercel kiểm tra

Quay lại tab Vercel ở phần `Settings → Domains`. Bên cạnh `nguyenvanman.com` và `www.nguyenvanman.com` sẽ có chấm đỏ ghi `Invalid Configuration`. Đây là điều bình thường, chờ DNS lan truyền.

Bấm nút `Refresh` (biểu tượng vòng tròn) mỗi 5 đến 10 phút.

Khi DNS đã lan, chấm đỏ chuyển thành chấm xanh `Valid Configuration`. Vercel tự cấp chứng chỉ SSL (HTTPS) miễn phí trong 1 đến 2 phút sau đó.

### Bước 3.7 Mở trang trên trình duyệt

Vào `https://nguyenvanman.com`. Nếu thấy trang mời cà phê là xong.

---

## CÁC LẦN CẬP NHẬT WEB SAU NÀY

Khi bạn sửa file `index.html`, chỉ cần mở Terminal, vào lại thư mục và gõ:

```
cd "/Users/apple/Documents/MARKETING AGENT/Thiết kế website/Thiết kế Website/nguyenvanman-web"
vercel --prod
```

Trong vài giây, phiên bản mới sẽ thay thế phiên bản cũ ở `nguyenvanman.com`.

---

## XỬ LÝ SỰ CỐ THƯỜNG GẶP

### Vào tên miền vẫn hiện trang cũ
- DNS chưa cập nhật xong. Mở `https://dnschecker.org/`, gõ `nguyenvanman.com` chọn `A`, kiểm tra đã hiện `76.76.21.21` chưa. Chờ tiếp nếu chưa.
- Xoá cache DNS Mac: mở Terminal gõ `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`

### Vercel báo `Invalid Configuration` mãi
- Kiểm tra A record đúng `76.76.21.21` (không có thêm dấu cách, không bị nhập nhầm).
- Kiểm tra CNAME `www` trỏ `cname.vercel-dns.com` (đúng chính tả).

### Website hiện được nhưng HTTPS báo không an toàn
- Vercel cần 1 đến 5 phút sau khi DNS valid để cấp SSL. Chờ thêm và refresh.

### Vào nguyenvanman.com được nhưng www.nguyenvanman.com không vào được (hoặc ngược lại)
- Vào Vercel `Settings → Domains`, kiểm tra cả 2 đều xanh.
- Trong Vercel có thể chọn redirect `www` về domain gốc hoặc ngược lại, bằng cách bấm vào tên miền và chọn `Redirect to`.

### Quên đăng nhập Vercel CLI
- Gõ `vercel logout` rồi `vercel login` lại.

---

## TÓM TẮT GIÁ TRỊ DNS CẦN GHI Ở AIDA

```
Type   Name   Value                     TTL
A      @      76.76.21.21               3600
CNAME  www    cname.vercel-dns.com      3600
```

Nếu bạn muốn tôi hỗ trợ chụp lại từng bước trên Vercel hoặc trên AIDA, gửi ảnh chụp màn hình của trang bạn đang xem, tôi sẽ chỉ đúng vị trí cần bấm.
