# Báo cáo nguyên nhân gốc: ký phát hành B6H v3.0.3 và v3.0.4

**Ngày điều tra:** 23/11/2026 (Asia/Saigon)
**Phạm vi:** kiểm tra chỉ đọc workflow, lịch sử Git, GitHub Actions và metadata release. Không thay đổi secret, environment, khóa ký, tag hay release.

## Kết luận

B6H v3.0.4 bị chặn vì workflow phát hành hiện tại yêu cầu biến bí mật `B6H_UPDATE_SIGNING_KEY_B64` trước khi chạy kiểm tra, build hoặc đóng gói. Trong lúc kiểm tra, GitHub không có secret này ở repository hoặc environment `b6h-production-release`, nên bước preflight nhận giá trị rỗng và dừng.

Đây không phải là điều kiện mới chỉ áp dụng cho v3.0.4. Workflow có cùng bước kiểm tra ở tag v3.0.3. Bản v3.0.3 được phát hành bằng quy trình owner-side nằm ngoài lần chạy Actions đó: metadata GitHub cho thấy tài khoản chủ repo tải các gói và catalog lên trước khi job bắt đầu; lần chạy và lần chạy lại của Actions đều thất bại tại preflight, trước khi build. Dữ liệu GitHub không chứng minh chính xác máy hoặc lệnh đã tạo chữ ký v3.0.3. Quy trình local dùng khóa production được tài liệu hóa và phù hợp với dấu vết này, nhưng cần log lệnh của chủ repo để khẳng định chính xác.

`npm.cmd run release:prepare` không yêu cầu secret và đã chuẩn bị metadata phiên bản. Nút chặn là bước kiểm tra trong `.github/workflows/release.yml`, không phải script chuẩn bị release.

## Bằng chứng và dòng thời gian

| Bằng chứng | Kết quả |
|---|---|
| Workflow ở tag `v3.0.2` | Tên workflow cũ là “Windows Installer + Modular Update Release”. Không khai báo environment phát hành, không có `B6H_UPDATE_SIGNING_KEY_B64`, không đóng gói/ký modular packages hoặc catalog trong job. Job tạo draft release và tải Setup. |
| Release `v3.0.2` và run `44455369049` | Actions run thành công; Setup và `RELEASE-EVIDENCE.txt` do `github-actions[bot]` tải lên. Các gói Core/Frontend, catalog, chữ ký và sidecar được tài khoản `huyhoang2001` tải lên sau đó. |
| Tài liệu tại `v3.0.2` | `docs/DEVELOPER_RELEASES.md` ghi khóa Ed25519 riêng production ở `%LOCALAPPDATA%\B6H\release-signing\update-private.pem`, ngoài repository, ACL giới hạn cho user hiện tại và SYSTEM. Tài liệu chỉ cách tạo catalog bằng `scripts/update-package.mjs ... --key <đường-dẫn-khóa-local>` và xác minh chữ ký bằng public key. |
| Thay đổi `d936385` — “Fix incremental production release pipeline” | Commit ngày 19/11/2026 13:17:42 +07 thay đổi workflow và tài liệu: thêm job environment `b6h-production-release`, preflight secret, kiểm tra khóa so với trust root nhúng, xử lý khóa tạm trên runner, ký packages/catalog và kiểm tra/upload tự động. Đây là điểm đưa yêu cầu secret vào workflow Actions. |
| Workflow ở tag `v3.0.3` so với hiện tại | Phần yêu cầu ký giống hệt workflow hiện tại; khác biệt được tìm thấy từ tag đến HEAD nằm ở `scripts/release-plan.mjs`, không phải ở yêu cầu secret của workflow. |
| Release `v3.0.3`, ngày 19/11 | Release được publish lúc 14:12:38 +07. Các asset được `huyhoang2001` upload khoảng 14:12:03–14:12:20 +07. Run `44477852206` chỉ bắt đầu job lúc 14:12:44 +07, tức sau khi asset đã được tải lên và release đã publish. |
| Run `44477852206`, cả hai attempt | Attempt đầu và lần chạy lại ngày 23/11 đều dừng tại `Validate signing credential before builds`. Log báo secret `B6H_UPDATE_SIGNING_KEY_B64` bị thiếu. Build, ký, upload và xác minh các bước sau không chạy. |
| Environment `b6h-production-release` | Metadata GitHub ghi environment được tạo 19/11/2026 lúc 14:12:41 +07, sau thời điểm release v3.0.3 đã publish. Lúc kiểm tra, environment không có secret và không có protection rule/reviewer. API repository cũng không cho thấy repository secret cùng tên. Repo thuộc tài khoản cá nhân nên không có org secret cần xét trong trường hợp này. |
| Khóa/trust root local | Tệp production private key đã tồn tại ở vị trí được tài liệu hóa và đã được kiểm tra khớp trust root production nhúng, không hiển thị hoặc sao chép giá trị khóa. Catalog public của v3.0.3 đã qua xác minh chữ ký, kích thước và SHA-256 trong lần kiểm tra trước. |

Thời điểm upload và người upload là bằng chứng mạnh rằng v3.0.3 dùng quy trình phát hành owner-side ngoài Actions. Tuy vậy, metadata asset không chứa lịch sử lệnh ký; vì thế báo cáo không khẳng định dứt khoát rằng từng asset đã được ký trên đúng máy local cụ thể. Quy trình khóa local là phương thức đã được tài liệu hóa ở v3.0.2 và cùng key identity production có thể xác minh bằng trust root.

## Vì sao v3.0.4 bị chặn

Workflow hiện tại khai báo `environment: b6h-production-release`. Step preflight chuyển `${{ secrets.B6H_UPDATE_SIGNING_KEY_B64 }}` vào biến môi trường, yêu cầu biến không rỗng, giải mã khóa vào thư mục tạm của runner và xác minh public key tương ứng có trong `B6H_UPDATE_TRUST_ROOTS`. Nếu thiếu hoặc sai khóa, job dừng trước mọi build.

GitHub định nghĩa secret environment chỉ sẵn có cho job tham chiếu environment; secret repository/organization được đọc khi workflow được xếp hàng, còn secret environment được đọc khi job bắt đầu. Workflow không tự lấy khóa local của chủ repo. Tại thời điểm điều tra, cả repository và environment đều không cung cấp secret đúng tên, phù hợp với log lỗi. Environment hiện không có required reviewer, nên riêng tên “production” không tạo lớp phê duyệt.

Đây là thay đổi thiết kế có chủ ý ở commit `d936385`: chuyển việc ký và upload modular artifacts từ thao tác owner-side sang pipeline Actions có kiểm tra khóa và tính toàn vẹn. Nhưng cấu hình secret/protection chưa được hoàn tất. Release v3.0.3 vẫn được publish theo đường owner-side; lần chạy Actions của nó không phải lần tạo artifacts.

## Có thể dùng lại khóa và cách phát hành cũ không?

Có thể tái sử dụng cùng production key nếu khóa local hiện có vẫn do chủ sở hữu kiểm soát, khớp trust root đang nhúng trong app/runner và được dùng trên máy đáng tin cậy. Việc xác minh đã kiểm tra tính tương thích khóa mà không in khóa hay giá trị bí mật. Cùng key ID/trust root duy trì identity chữ ký hiện tại; không tạo key mới hoặc thay trust root.

Có hai hướng vận hành, cần chủ repo quyết định và thực hiện sau điều tra:

1. **Tiếp tục pipeline hiện tại (khuyến nghị để giữ kiểm soát tự động):** cấu hình secret trong đúng environment `b6h-production-release` bằng bản Base64 của chính production PEM hiện có; bật required reviewer phù hợp trước khi cho phép job truy cập. Workflow sẽ tự xác minh khóa với trust root trước build. Không gửi secret qua chat, issue, log hoặc commit. Không tạo khóa mới.
2. **Khôi phục đường ký local/owner-side:** chỉ khi chủ repo xác nhận vẫn muốn dùng quy trình cũ. Dùng script phát hành đã được tài liệu hóa với khóa local hiện có; xác minh từng package và catalog bằng public trust root, sequence/base URL, checksum và nội dung draft trước khi tải lên/publish. Đây không phải là cách làm cho workflow Actions hiện tại tự chạy; workflow hiện tại vẫn thất bại ở preflight nếu thiếu secret. Không nên bỏ hoặc nới kiểm tra chữ ký để né lỗi.

Khuyến nghị sửa nhỏ và an toàn nhất là hoàn tất cấu hình environment mà workflow hiện tại đã yêu cầu, không sửa code để bỏ cổng ký và không thay identity khóa. Việc cấu hình đó nằm ngoài phạm vi điều tra read-only này và chưa được thực hiện.

## Các bước chính xác để tiếp tục v3.0.4

1. Chủ repo đăng nhập GitHub, mở **Settings → Environments → `b6h-production-release`** của repository. Environment đã tồn tại; không cần tạo environment khác.
2. Thêm required reviewer là chủ thể phát hành được ủy quyền; lưu cấu hình và xác nhận job cần approval trước khi đọc secret.
3. Trên máy tin cậy giữ khóa production hiện có, xác nhận tệp đúng là PEM tương ứng trust root production. Tạo giá trị Base64 trong bộ nhớ/clipboard được bảo vệ hoặc quy trình secret manager nội bộ; không in ra terminal log, không đặt vào file trong repository và không gửi qua chat. Không thay đổi private key.
4. Trong phần **Environment secrets** của `b6h-production-release`, thêm tên `B6H_UPDATE_SIGNING_KEY_B64` với Base64 của PEM đó. Không lưu ở repository secret nếu mục tiêu là giữ khóa giới hạn cho environment production.
5. Kiểm tra lại rằng secret chỉ được cấp cho environment này và reviewer protection đang bật; không đọc/echo lại giá trị secret. Workflow sẽ kiểm tra public key khớp trust root trước khi build.
6. Sau khi metadata v3.0.4 đã được chủ repo duyệt và đưa vào ref phát hành theo quy trình release, chạy workflow đúng ref/tag đã được phê duyệt. Approver kiểm tra run, artifact, catalog signature, package signature, checksum và online discovery; chỉ publish sau khi tất cả kiểm tra đạt.
7. Nếu cần duy trì luồng phát hành thủ công đã dùng cho v3.0.3, chủ repo phải chọn rõ luồng đó thay cho pipeline tự động và tự xác minh đầy đủ các artifact. Không giả định workflow đã tạo các file được tải lên thủ công.

**Trạng thái hiện tại:** chưa cấu hình secret/reviewer, không sửa workflow, không build package, không tạo/push tag và không thay đổi release. Metadata ứng viên 3.0.4 đang có sẵn trong working tree nhưng vẫn là thay đổi chưa commit; không coi v3.0.4 đã được phát hành.

## Phạm vi và giới hạn xác minh

- Đã đọc workflow ở tag v3.0.2/v3.0.3 và HEAD, lịch sử commit thay đổi signing, metadata release/assets, run và log Actions, tài liệu phát hành cũ, các lệnh CLI ký/xác minh.
- Đã kiểm tra API secrets/environment mà không đọc hoặc hiển thị secret values. Không thực hiện API ghi.
- Không chạy build/test phát hành: mục tiêu là điều tra workflow/signing, các workflow v3.0.3 đã thất bại trước build, và yêu cầu cấm build production packages.
- Không thể chứng minh chính xác máy/lệnh ký v3.0.3 chỉ bằng GitHub asset metadata; cần log phát hành local của chủ repo nếu cần xác nhận pháp chứng tuyệt đối.

## Tệp thay đổi

- `docs/RELEASE_SIGNING_ROOT_CAUSE_V3.0.4.md` — báo cáo điều tra tiếng Việt này. Không sửa mã nguồn, workflow hoặc dữ liệu release.

## Nguồn tài liệu GitHub

- [Secrets reference](https://docs.github.com/en/actions/reference/security/secrets): thời điểm đọc repository/organization secrets và environment secrets.
- [Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments): environment secrets chỉ cấp cho job tham chiếu environment và có thể yêu cầu reviewer.
