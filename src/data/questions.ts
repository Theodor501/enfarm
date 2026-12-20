import { AvatarMeta, MapStationMeta, QuestionItem } from '../types/game';

export const AVATARS: AvatarMeta[] = [
  {
    id: 'agronomist',
    name: 'Kỹ sư Nông nghiệp',
    role: 'Chuyên gia đo đất & dinh dưỡng cây trồng',
    accentColor: '#306B1B',
    bgTint: '#EEF6EA',
  },
  {
    id: 'sales',
    name: 'Chuyên viên Sales',
    role: 'Tư vấn giải pháp & chốt hợp đồng',
    accentColor: '#D97706',
    bgTint: '#FEF3C7',
  },
  {
    id: 'marketer',
    name: 'Marketer',
    role: 'Truyền thông giá trị & thu hút khách hàng',
    accentColor: '#2563EB',
    bgTint: '#DBEAFE',
  },
  {
    id: 'farmer',
    name: 'Nông dân Công nghệ',
    role: 'Ứng dụng cảm biến & canh tác thông minh',
    accentColor: '#6B4F35',
    bgTint: '#F3ECE4',
  },
  {
    id: 'qc',
    name: 'Kiểm soát Chất lượng (QC)',
    role: 'Kiểm định thiết bị & giao nhận chuẩn xác',
    accentColor: '#0D9488',
    bgTint: '#CCFBF1',
  },
  {
    id: 'cskh',
    name: 'Chăm sóc Khách hàng',
    role: 'Đồng hành kỹ thuật & giữ chân khách hàng',
    accentColor: '#E11D48',
    bgTint: '#FFE4E6',
  },
];

export const MAP_STATIONS: MapStationMeta[] = [
  {
    index: 0,
    name: 'Trạm Thấu Hiểu',
    location: 'Văn phòng',
    focus: 'Hiểu khách hàng & cách tiếp cận nhà vườn',
    color: '#306B1B',
  },
  {
    index: 1,
    name: 'Trạm Phủ Sóng',
    location: 'Studio & Cánh đồng',
    focus: 'Hiểu công việc hàng ngày của đội Marketing',
    color: '#4D7C0F',
  },
  {
    index: 2,
    name: 'Trạm Chạm Thực Tế',
    location: 'Vườn mẫu',
    focus: 'Cách Sales tư vấn, so sánh & giải tỏa băn khoăn',
    color: '#B45309',
  },
  {
    index: 3,
    name: 'Trạm Chốt Đơn & Giao Hàng',
    location: 'Kho & Văn phòng',
    focus: 'Nhịp chốt đơn & phối hợp giữa Sales với Kho',
    color: '#6B4F35',
  },
  {
    index: 4,
    name: 'Trạm Đồng Hành',
    location: 'Nông trại',
    focus: 'Phối hợp Sales – Kỹ thuật – Kho – CSKH sau bán',
    color: '#0F766E',
  },
  {
    index: 5,
    name: 'Trạm Lan Tỏa',
    location: 'Siêu Nông Trại',
    focus: 'Tâm lý nghề Sales & tinh thần đồng đội enfarm',
    color: '#D97706',
  },
];

export const DEFAULT_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // MAP 1 – TRẠM THẤU HIỂU (Văn phòng)
  // =========================================================================
  {
    id: 'q1',
    mapIndex: 0,
    questionIndexInMap: 0,
    type: 'single',
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Sales gọi cho 100 khách hàng: 90 người chưa nghe máy, 9 người từ chối và 1 người hẹn suy nghĩ thêm. Theo tinh thần nghề Sales, có bao nhiêu người vẫn là khách tiềm năng?',
    options: [
      { id: 'a', text: '0 khách, vì chưa có ai đồng ý mua hàng ngay.' },
      { id: 'b', text: '1 khách, vì chỉ người hẹn suy nghĩ mới còn cơ hội.' },
      { id: 'c', text: '100 khách, vì khi chưa chặn liên lạc thì vẫn còn cơ hội.' },
      { id: 'd', text: '90 khách, vì người chưa nghe máy đều đang chờ gọi lại.' },
    ],
    correctOptionIds: ['c'],
    hint: 'Khách chưa nghe máy hoặc từ chối lúc bận rộn vẫn có thể quay lại quan tâm khi vào đúng vụ mùa.',
    explanation:
      'Một nhân viên Sales không bỏ cuộc sau cuộc gọi đầu tiên — miễn còn giữ được liên lạc lịch sự, cả 100 người đều có thể trở thành khách hàng khi đúng thời điểm.',
  },
  {
    id: 'q2',
    mapIndex: 0,
    questionIndexInMap: 1,
    type: 'single',
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Trong lúc tư vấn, khách hàng hỏi một câu kỹ thuật chuyên sâu mà Sales chưa chắc chắn 100%. Sales nên làm gì để giữ uy tín cho công ty?',
    options: [
      {
        id: 'a',
        text: 'Tự suy đoán nhanh theo kinh nghiệm để trả lời liền kẻo khách thấy mình thiếu chuyên môn.',
      },
      {
        id: 'b',
        text: 'Ghi nhận câu hỏi, hỏi lại Kỹ sư/R&D cho chính xác rồi phản hồi khách đúng giờ đã hẹn.',
      },
      {
        id: 'c',
        text: 'Chuyển hướng sang nói chuyện khuyến mãi để khách hàng tạm quên câu hỏi kỹ thuật đó.',
      },
      {
        id: 'd',
        text: 'Nhờ khách tự tìm đọc trên mạng hoặc gửi tài liệu dài để khách tự đọc lấy thông tin.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Tư vấn sai kỹ thuật sẽ làm mất lòng tin của cả công ty — nhờ đúng chuyên gia hỗ trợ luôn an toàn và chuyên nghiệp hơn.',
    explanation:
      'Sales là cầu nối giữa khách hàng và đội chuyên môn. Khi Sales chủ động hỏi lại Kỹ sư/R&D để trả lời chuẩn xác, uy tín của cả đội ngũ enfarm đều được bảo vệ.',
  },
  {
    id: 'q3',
    mapIndex: 0,
    questionIndexInMap: 2,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Nhà vườn trồng sầu riêng phản ánh cây phát triển kém, lá vàng và nghi ngờ đất thiếu chất. Sales enfarm nên tư vấn thế nào?',
    options: [
      {
        id: 'a',
        text: 'Khẳng định đất đang thiếu đạm và khuyên khách bổ sung phân bón giàu đạm ngay lập tức.',
      },
      {
        id: 'b',
        text: 'Khuyên dùng máy đo kiểm tra dinh dưỡng, pH đất và xem tình trạng cây trước khi gợi ý.',
      },
      {
        id: 'c',
        text: 'Gợi ý tăng thêm lượng phân bón NPK tổng hợp kết hợp tưới kích rễ để cây nhanh hồi phục.',
      },
      {
        id: 'd',
        text: 'Giới thiệu ngay gói thiết bị cao cấp nhất kèm phân bón phục hồi để xử lý nhanh cho vườn.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Vàng lá có thể do đất chua, úng nước hoặc thừa phân — phải đo kiểm tra thực tế trước chứ không đoán mò.',
    explanation:
      'Giá trị cốt lõi của enfarm là "đo trước khi bón": kiểm tra chỉ số đất thực tế kết hợp quan sát vườn để đưa ra lời khuyên chính xác, giúp bà con tránh tốn tiền oan.',
  },
  {
    id: 'q4',
    mapIndex: 0,
    questionIndexInMap: 3,
    type: 'boss',
    timeLimitSec: 45,
    points: 200,
    prompt:
      '[BOSS THẤU HIỂU] Nhiều nông dân lâu năm hay nói: "Tôi trồng 15 năm nhìn lá biết bệnh rồi, cần gì máy đo!". Marketing nên nói sao để bà con thấy dễ nghe mà vẫn hiểu ích lợi của máy?',
    options: [
      {
        id: 'a',
        text: 'Tôn trọng kinh nghiệm nhà vườn, đồng thời chia sẻ máy giúp phát hiện sớm thay đổi dưới rễ.',
      },
      {
        id: 'b',
        text: 'Đưa số liệu chứng minh việc nhìn lá bằng mắt thường rất dễ nhầm lẫn so với máy móc hiện đại.',
      },
      {
        id: 'c',
        text: 'Nhấn mạnh công nghệ thông minh thế hệ mới vượt trội hơn hẳn cách làm nông truyền thống trước đây.',
      },
      {
        id: 'd',
        text: 'Bỏ qua nhóm nông dân lớn tuổi nhiều kinh nghiệm, chỉ tập trung quảng cáo cho các bạn trẻ mới trồng.',
      },
    ],
    correctOptionIds: ['a'],
    hint: 'Không ai thích bị chê kinh nghiệm lâu năm của mình — hãy định vị máy enfarm là trợ thủ giúp bảo vệ thành quả từ dưới lòng đất.',
    explanation:
      'Khi lá bắt đầu vàng thì rễ dưới đất đã yếu từ vài tuần trước. Tôn trọng kinh nghiệm nhà vườn và ví máy đo như "mắt thần dưới rễ" giúp bà con cởi mở đón nhận công nghệ.',
  },

  // =========================================================================
  // MAP 2 – TRẠM PHỦ SÓNG (Studio & Cánh đồng - Hiểu đội Marketing)
  // =========================================================================
  {
    id: 'q5',
    mapIndex: 1,
    questionIndexInMap: 0,
    type: 'single',
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Trong hành trình đưa thiết bị đến tay nhà vườn, vai trò chính hằng ngày của đội ngũ Marketing tại enfarm là gì?',
    options: [
      {
        id: 'a',
        text: 'Trực tiếp đến từng vườn giao máy và thu tiền mặt của khách hàng sau khi chốt xong đơn.',
      },
      {
        id: 'b',
        text: 'Giúp bà con biết đến, hiểu giá trị sản phẩm và để lại thông tin để Sales liên hệ tư vấn.',
      },
      {
        id: 'c',
        text: 'Kiểm tra kỹ thuật thiết bị trong kho và chịu trách nhiệm bảo hành linh kiện khi có sự cố.',
      },
      {
        id: 'd',
        text: 'Phụ trách toàn bộ quy trình đóng gói, xuất hóa đơn và theo dõi tiến độ giao nhận hàng.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Marketing là người "mở đường" tạo sự tin tưởng trước, để đội Sales tiếp nhận khách quan tâm và tư vấn chốt đơn.',
    explanation:
      'Marketing giúp thị trường biết tới enfarm qua video, bài viết, hội thảo vườn mẫu... và thu hút những nhà vườn quan tâm gửi về cho Sales chăm sóc.',
  },
  {
    id: 'q6',
    mapIndex: 1,
    questionIndexInMap: 1,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Có những tuần quảng cáo thu về rất nhiều người nhắn tin hỏi thăm, nhưng số người mua thực tế lại ít. Marketing và Sales nên ưu tiên làm gì?',
    options: [
      {
        id: 'a',
        text: 'Chi thêm thật nhiều tiền chạy quảng cáo để lấy số lượng tin nhắn nhiều hơn nữa bù vào đơn thiếu.',
      },
      {
        id: 'b',
        text: 'Giảm giá bán thiết bị ngay lập tức trên mọi kênh để kích thích người hỏi nhanh chóng xuống tiền.',
      },
      {
        id: 'c',
        text: 'Cùng rà soát xem người hỏi có đúng nhà vườn thật không và điều chỉnh cách tư vấn cho sát nhu cầu.',
      },
      {
        id: 'd',
        text: 'Tuyển thêm người trực tin nhắn trả lời thật nhanh mà không cần thay đổi nội dung quảng cáo cũ.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Nếu đầu vào chưa đúng đối tượng hoặc tư vấn chưa trúng nỗi lo của khách, tăng tiền quảng cáo cũng khó ra thêm đơn.',
    explanation:
      'Marketing và Sales phải ngồi lại cùng nhau: kiểm tra xem quảng cáo có đang hút nhầm người xem dạo hay không, và cách Sales tư vấn đang vướng ở bước nào.',
  },
  {
    id: 'q7',
    mapIndex: 1,
    questionIndexInMap: 2,
    type: 'multi',
    timeLimitSec: 40,
    points: 100,
    prompt:
      'Khi xem video quảng cáo máy đo đất enfarm, nhiều người nhắn tin vì tưởng nhầm là "máy tự động bón phân". Marketing nên phối hợp sửa thế nào? (Chọn nhiều đáp án)',
    options: [
      {
        id: 'a',
        text: 'Nói rõ ngay từ đầu video đây là máy đo chỉ số đất và gợi ý cách bón phân chuẩn cho cây.',
      },
      {
        id: 'b',
        text: 'Hỏi thêm khách trồng cây gì và diện tích vườn bao nhiêu khi khách để lại số điện thoại.',
      },
      {
        id: 'c',
        text: 'Hỏi lại đội Sales xem khách hay hiểu nhầm chỗ nào để chỉnh sửa nội dung video cho rõ hơn.',
      },
      {
        id: 'd',
        text: 'Giữ nguyên video cũ vì cứ có thật nhiều người bấm xem và bình luận là quảng cáo đã thành công.',
      },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    hint: 'Quảng cáo hay không chỉ ở lượt xem nhiều, mà phải nói đúng công dụng để Sales tư vấn đúng người có nhu cầu thật.',
    explanation:
      'Marketing giải thích rõ ngay từ đầu video, sàng lọc thông tin vườn và liên tục nghe phản hồi từ Sales sẽ giúp giảm hẳn các cuộc gọi nhầm công dụng.',
  },
  {
    id: 'q8',
    mapIndex: 1,
    questionIndexInMap: 3,
    type: 'boss',
    timeLimitSec: 45,
    points: 200,
    prompt:
      '[BOSS PHỦ SÓNG] Nhiều bà con xem video enfarm hôm nay nhưng 1 tháng sau, qua buổi thử máy tại vườn, mới nhắn Sales mua hàng. Vì sao Marketing vẫn phải làm video đều đặn dù chưa thấy khách mua ngay?',
    options: [
      {
        id: 'a',
        text: 'Video giúp bà con quen mặt, hiểu công dụng và có niềm tin trước khi quyết định mua sau này.',
      },
      {
        id: 'b',
        text: 'Video giúp tăng lượt thích trên mạng cho vui, còn việc bán được máy hoàn toàn nhờ nhân viên Kho.',
      },
      {
        id: 'c',
        text: 'Do lịch đăng bài đã lên kế hoạch sẵn từ đầu năm nên phòng Marketing bắt buộc phải làm cho đủ số lượng.',
      },
      {
        id: 'd',
        text: 'Nhà vườn thường quyết định chi tiền ngay trong lần đầu xem video nên không cần chờ qua thử máy.',
      },
    ],
    correctOptionIds: ['a'],
    hint: 'Thiết bị nông nghiệp giá trị cao cần thời gian tạo lòng tin — xem video hôm nay là bước gieo hạt để tháng sau Sales thu hoạch đơn.',
    explanation:
      'Hành trình mua máy của nông dân thường kéo dài nhiều tuần. Nếu ngừng làm nội dung nhận diện hôm nay thì tháng sau lượng khách tự tìm đến Sales sẽ sụt giảm rõ rệt.',
  },

  // =========================================================================
  // MAP 3 – TRẠM CHẠM THỰC TẾ (Vườn mẫu)
  // =========================================================================
  {
    id: 'q9',
    mapIndex: 2,
    questionIndexInMap: 0,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Khi khách hàng so sánh máy đo đất enfarm với một thiết bị giá rẻ trên thị trường, Sales nên thuyết phục thế nào?',
    options: [
      {
        id: 'a',
        text: 'Chủ động giảm giá bán xuống ngang bằng đối thủ ngay tại chỗ để giữ chân khách hàng.',
      },
      {
        id: 'b',
        text: 'Chê bai các nhược điểm và lỗi vặt của sản phẩm giá rẻ để khách không còn muốn mua bên kia.',
      },
      {
        id: 'c',
        text: 'Giải thích sự khác biệt về độ chính xác, bảo hành và đội kỹ sư đồng hành hướng dẫn sử dụng.',
      },
      {
        id: 'd',
        text: 'Khẳng định sản phẩm công ty tốt nhất thị trường dựa trên uy tín lâu năm mà không cần giải thích.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Thay vì phá giá hay chê đối thủ, hãy giúp khách thấy giá trị sử dụng lâu dài và sự hỗ trợ kỹ thuật sau khi mua.',
    explanation:
      'Máy giá rẻ thường nhanh sai số và không có ai hướng dẫn đọc kết quả. Sales enfarm thuyết phục bằng độ tin cậy, bảo hành rõ ràng và đội kỹ thuật đồng hành cùng vườn.',
  },
  {
    id: 'q10',
    mapIndex: 2,
    questionIndexInMap: 1,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Một nhà vườn còn phân vân vì chưa từng thấy máy đo đất enfarm hoạt động thực tế. Sales, Marketing và Kỹ thuật có thể phối hợp ra sao để khách yên tâm?',
    options: [
      {
        id: 'a',
        text: 'Tiếp tục gọi điện nhắc lại mỗi ngày và gửi bảng giá giảm sâu để khách nhanh quyết định.',
      },
      {
        id: 'b',
        text: 'Gửi video vườn mẫu do Marketing làm và nhờ Kỹ thuật hỗ trợ đo thử nếu khách cần.',
      },
      {
        id: 'c',
        text: 'Gửi bản thông số kỹ thuật chi tiết của nhà sản xuất để khách tự nghiên cứu tại nhà.',
      },
      {
        id: 'd',
        text: 'Tạm ngưng liên lạc với khách này để tập trung tìm kiếm những khách hàng dễ chốt hơn.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Nông dân tin nhất vào "mắt thấy tai nghe" — video thực tế và trải nghiệm đo thử cùng kỹ sư giúp gỡ bỏ mọi do dự.',
    explanation:
      'Đây là ví dụ điển hình của sự phối hợp 3 bên: Marketing cung cấp tư liệu vườn mẫu đáng tin, Kỹ thuật đảm bảo trải nghiệm đo chuẩn xác, và Sales đồng hành chốt giải pháp.',
  },
  {
    id: 'q11',
    mapIndex: 2,
    questionIndexInMap: 2,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Khi đi vườn mẫu và nghe nhiều nhà vườn góp ý màn hình ứng dụng hơi khó đọc ngoài trời nắng, Sales nên làm gì?',
    options: [
      {
        id: 'a',
        text: 'Chỉ hướng dẫn riêng cho từng khách cách che nắng tạm thời rồi không cần báo lại công ty.',
      },
      {
        id: 'b',
        text: 'Ghi nhận phản hồi thực tế gửi R&D/Sản phẩm cải tiến và báo Marketing lưu ý khi hướng dẫn.',
      },
      {
        id: 'c',
        text: 'Giải thích với khách rằng thiết kế đã cố định nên bà con cố gắng làm quen dần khi dùng.',
      },
      {
        id: 'd',
        text: 'Tạm ngưng đưa khách ra vườn mẫu dùng thử cho đến khi hoàn toàn không còn góp ý nào nữa.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Sales và CSKH là tai mắt gần nhà vườn nhất — mỗi góp ý thực tế đều giúp sản phẩm ngày càng dễ dùng hơn.',
    explanation:
      'Khi Sales mang tiếng nói thực tế từ vườn về cho đội Sản phẩm/R&D nâng cấp và giúp Marketing làm video hướng dẫn rõ hơn, cả công ty cùng tạo ra sản phẩm sát nhu cầu bà con.',
  },
  {
    id: 'q12',
    mapIndex: 2,
    questionIndexInMap: 3,
    type: 'boss',
    timeLimitSec: 40,
    points: 200,
    prompt:
      '[BOSS VƯỜN MẪU] Một khách hàng nói: "Máy bên em cao hơn bên khác 2 triệu, nhưng anh vẫn muốn mua bên em". Điều gì có khả năng cao nhất khiến khách quyết định như vậy?',
    options: [
      { id: 'a', text: 'Khách hàng chưa kịp đối chiếu kỹ bảng giá của những đơn vị khác.' },
      { id: 'b', text: 'Khách hàng tin tưởng chất lượng máy, dịch vụ và người tư vấn.' },
      { id: 'c', text: 'Khách hàng cần thiết bị gấp nên chấp nhận mức chênh lệch giá.' },
      { id: 'd', text: 'Sales giao tiếp khéo léo và cam kết nhiều quà tặng kèm theo.' },
    ],
    correctOptionIds: ['b'],
    hint: 'Khách đã biết rõ chênh lệch 2 triệu mà vẫn chọn enfarm — lý do lớn nhất nằm ở niềm tin.',
    explanation:
      'Niềm tin vào chất lượng thiết bị, dịch vụ hỗ trợ sau bán và sự tận tâm của đội ngũ enfarm là điều giúp công ty chiến thắng mà không cần chạy đua giảm giá.',
  },

  // =========================================================================
  // MAP 4 – TRẠM CHỐT ĐƠN & GIAO HÀNG (Kho & Văn phòng)
  // =========================================================================
  {
    id: 'q13',
    mapIndex: 3,
    questionIndexInMap: 0,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Khi khách đã đồng ý mua và chuẩn bị chuyển khoản, Sales cần làm gì để phối hợp trơn tru với bộ phận Kế toán và Kho?',
    options: [
      {
        id: 'a',
        text: 'Báo Kho gửi hàng đi trước rồi thong thả thu thập thông tin hóa đơn và địa chỉ sau.',
      },
      {
        id: 'b',
        text: 'Gửi đủ thông tin đơn, chứng từ chuyển khoản và yêu cầu hóa đơn VAT đúng mẫu ngay.',
      },
      {
        id: 'c',
        text: 'Đưa số điện thoại Kế toán cho khách tự liên hệ xác nhận tiền và hỏi tiến độ hóa đơn.',
      },
      {
        id: 'd',
        text: 'Chờ gom đủ tất cả các đơn hàng trong tuần rồi mới chuyển cho Kho và Kế toán xử lý.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Thông tin đầu vào đầy đủ và chính xác ngay từ bước chốt đơn giúp Kế toán đối soát nhanh và Kho xuất hàng không bị trễ.',
    explanation:
      'Sales bàn giao đủ thông tin khách hàng, biên lai và yêu cầu hóa đơn ngay từ đầu sẽ giúp Kế toán – Kho tiết kiệm rất nhiều thời gian hỏi lại và giao máy đúng hẹn.',
  },
  {
    id: 'q14',
    mapIndex: 3,
    questionIndexInMap: 1,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Việc bộ phận QC kiểm định kỹ từng máy và Kho đóng gói cẩn thận hỗ trợ trực tiếp điều gì cho công việc của Sales và Marketing?',
    options: [
      {
        id: 'a',
        text: 'Chủ yếu chỉ giúp phòng Kho hoàn thành đủ chỉ tiêu công việc hằng ngày của riêng mình.',
      },
      {
        id: 'b',
        text: 'Giảm lỗi khi giao tới vườn, giữ uy tín thương hiệu để dễ chốt khách mới và giới thiệu.',
      },
      {
        id: 'c',
        text: 'Giúp phòng Marketing giảm hẳn công việc làm nội dung giới thiệu tính năng thiết bị mới.',
      },
      {
        id: 'd',
        text: 'Cho phép đội Sales tự tin nâng giá bán sản phẩm cao hơn hẳn so với mức giá quy định.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Một chiếc máy lỗi đến tay khách có thể xóa sạch công sức quảng cáo của Marketing và tư vấn của Sales.',
    explanation:
      'Chất lượng sản phẩm từ QC và sự chỉn chu của Kho chính là nền tảng vững chắc nhất giúp Marketing giữ chữ tín khi truyền thông và Sales tự tin tư vấn.',
  },
  {
    id: 'q15',
    mapIndex: 3,
    questionIndexInMap: 2,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Khách hàng ở xa đang cần máy gấp cho kịp đợt bón phân. Sales nên phối hợp thế nào với Kho và Vận chuyển để đảm bảo lời hứa?',
    options: [
      {
        id: 'a',
        text: 'Cứ hẹn chắc ngày giao theo mong muốn của khách để chốt nhanh đơn rồi báo Kho sau.',
      },
      {
        id: 'b',
        text: 'Hỏi Kho tồn hàng và thời gian vận chuyển thực tế trước, rồi mới xác nhận lịch giao.',
      },
      {
        id: 'c',
        text: 'Yêu cầu nhân viên Kho phải tạm dừng mọi đơn hàng khác để ưu tiên riêng cho đơn này.',
      },
      {
        id: 'd',
        text: 'Khuyên khách tự thuê xe quen đến thẳng kho công ty lấy hàng để chủ động thời gian.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Kiểm tra thực tế tồn kho và lịch xe trước khi cam kết sẽ giúp cả Sales và Kho giữ trọn uy tín với nhà vườn.',
    explanation:
      'Sales chủ động kiểm tra lịch giao thực tế cùng Kho giúp tránh tình trạng "hứa một đằng, giao một nẻo", đồng thời giảm áp lực gấp gáp không đáng có cho bộ phận vận hành.',
  },
  {
    id: 'q16',
    mapIndex: 3,
    questionIndexInMap: 3,
    type: 'boss',
    timeLimitSec: 45,
    points: 200,
    prompt:
      '[BOSS KHO & VẬN HÀNH] Sales đã hẹn giao hàng cho khách vào thứ Sáu, nhưng bộ phận Kho báo tạm hết hàng chưa giao kịp. Lúc này Sales và Kho cần phối hợp thế nào cho chuyên nghiệp?',
    options: [
      {
        id: 'a',
        text: 'Yêu cầu bộ phận Kho phải tự xoay xở mọi cách để giữ đúng lịch giao thứ Sáu như đã hứa với khách.',
      },
      {
        id: 'b',
        text: 'Tạm dừng xử lý đơn hàng và báo cáo quản lý chờ quyết định trước khi liên hệ lại với khách hàng.',
      },
      {
        id: 'c',
        text: 'Cùng Kho kiểm tra phương án bù hàng sớm nhất và chủ động xin lỗi, hẹn lại lịch giao với khách.',
      },
      {
        id: 'd',
        text: 'Giải thích với khách rằng sự chậm trễ này là do bộ phận Kho cập nhật thiếu hàng để khách thông cảm.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Tuyệt đối không đổ lỗi giữa các phòng ban trước mặt khách — ưu tiên cùng nhau tìm hướng giao hàng và báo khách minh bạch.',
    explanation:
      'Trước khách hàng, tất cả chúng ta đều đại diện cho một thương hiệu enfarm duy nhất: phối hợp nội bộ tìm giải pháp trước và thông báo minh bạch với khách.',
  },

  // =========================================================================
  // MAP 5 – TRẠM ĐỒNG HÀNH (Nông trại)
  // =========================================================================
  {
    id: 'q17',
    mapIndex: 4,
    questionIndexInMap: 0,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Khách hàng phản ánh máy đo ra kết quả pH đất lệch nhiều so với lần đo trước. Sales nên phối hợp xử lý bước đầu thế nào?',
    options: [
      {
        id: 'a',
        text: 'Khẳng định máy hoạt động bình thường và hướng dẫn khách cứ giữ nguyên cách đo hiện tại.',
      },
      {
        id: 'b',
        text: 'Đề nghị khách mua thêm máy mới vì đầu cảm biến cũ có thể đã bị mòn sau thời gian sử dụng.',
      },
      {
        id: 'c',
        text: 'Hướng dẫn kiểm tra độ ẩm đất, vệ sinh đầu đo rồi nhờ Kỹ thuật kiểm tra nếu vẫn còn lệch.',
      },
      {
        id: 'd',
        text: 'Chỉ khách tự chỉnh lại con số hiển thị trên ứng dụng để khớp với kết quả của lần đo trước.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Kết quả đo đất thay đổi rất nhạy nếu đất quá khô hoặc đầu dò dính cặn — kiểm tra thao tác trước rồi nhờ Kỹ thuật hỗ trợ.',
    explanation:
      'Sales đồng hành kiểm tra thao tác tại vườn trước khi chuyển Kỹ thuật xử lý chuyên sâu giúp khách yên tâm và giảm tải đúng việc cho bộ phận Kỹ thuật.',
  },
  {
    id: 'q18',
    mapIndex: 4,
    questionIndexInMap: 1,
    type: 'single',
    timeLimitSec: 40,
    points: 100,
    prompt:
      'Khách báo máy bị lỗi và đòi đổi máy mới ngay lập tức, trong khi Kỹ thuật chưa kiểm tra xong và Kho chưa báo còn hàng đổi hay không. Bạn xử lý thế nào?',
    options: [
      {
        id: 'a',
        text: 'Hứa đổi máy mới ngay cho khách yên tâm trước, rồi yêu cầu Kỹ thuật và Kho xử lý theo lời hứa.',
      },
      {
        id: 'b',
        text: 'Gửi số điện thoại bộ phận Kỹ thuật để khách tự gọi trao đổi trực tiếp cho nhanh chóng hơn.',
      },
      {
        id: 'c',
        text: 'Ghi nhận hình ảnh lỗi, phối hợp Kỹ thuật – Kho kiểm tra rồi hẹn khách giờ phản hồi cụ thể.',
      },
      {
        id: 'd',
        text: 'Chưa trả lời khách vội mà chờ đến khi Kỹ thuật và Kho thống nhất xong phương án mới gọi lại.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Không hứa bừa khi chưa kiểm tra Kho, cũng không đẩy khách tự tìm Kỹ thuật — hãy làm đầu mối cam kết thời gian phản hồi rõ ràng.',
    explanation:
      'Giữ khách an tâm bằng mốc thời gian phản hồi cụ thể, đồng thời kết nối nhịp nhàng giữa Sales – Kỹ thuật – Kho để xử lý đúng quy trình.',
  },
  {
    id: 'q19',
    mapIndex: 4,
    questionIndexInMap: 2,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Một khách hàng thân thiết đã mua hàng 3 lần, nhưng lần này không hài lòng và có ý định chuyển sang dùng hãng khác. Bạn nên ưu tiên làm gì trước?',
    options: [
      {
        id: 'a',
        text: 'Tặng ngay mã giảm giá thật sâu cho lần mua tiếp theo để giữ chân khách hàng ở lại.',
      },
      {
        id: 'b',
        text: 'Phân tích các điểm yếu của sản phẩm đối thủ để khách thấy lựa chọn bên mình vẫn tốt hơn.',
      },
      {
        id: 'c',
        text: 'Lắng nghe, tìm nguyên nhân, giải quyết dứt điểm sự cố và lấy lại niềm tin của khách hàng.',
      },
      {
        id: 'd',
        text: 'Chuyển hồ sơ khách hàng này sang nhân viên khác chăm sóc để làm mới cuộc trò chuyện.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Khách đã tin mua 3 lần thì vấn đề nằm ở trải nghiệm bị gián đoạn lần này chứ không phải vì giá.',
    explanation:
      'Giữ chân khách hàng cũ luôn hiệu quả hơn nhiều so với tìm khách mới. Lắng nghe chân thành và sửa triệt để sự cố giúp biến khách bực thành khách trung thành.',
  },
  {
    id: 'q20',
    mapIndex: 4,
    questionIndexInMap: 3,
    type: 'boss',
    timeLimitSec: 45,
    points: 200,
    prompt:
      '[BOSS TĂNG TRƯỞNG] Công ty muốn tăng thêm doanh số trong tháng tới nhưng KHÔNG TĂNG tiền chạy quảng cáo. Đâu là hướng đi thực tế nhất mà Sales và CSKH có thể cùng phối hợp?',
    options: [
      {
        id: 'a',
        text: 'Yêu cầu nhân viên Sales gọi điện lặp lại gấp đôi số lần cho những khách đã từng từ chối trước đó.',
      },
      {
        id: 'b',
        text: 'Chăm sóc kỹ nhóm khách đang quan tâm và nhờ khách hàng cũ hài lòng giới thiệu thêm nhà vườn mới.',
      },
      {
        id: 'c',
        text: 'Triển khai giảm giá sâu đồng loạt mọi sản phẩm để thu hút thêm thật nhiều đơn hàng mới trong tháng.',
      },
      {
        id: 'd',
        text: 'Đề nghị phòng Marketing giữ nguyên ngân sách nhưng phải tự kiếm thêm lượng khách mới nhiều gấp đôi.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Khi lượng khách mới từ quảng cáo giữ nguyên, mỏ vàng nằm ở việc chăm kỹ khách đang theo dõi và truyền miệng từ khách hàng cũ!',
    explanation:
      'Tối ưu tỷ lệ chốt với khách đang quan tâm kết hợp CSKH tốt để nhà vườn giới thiệu bạn bè xung quanh là cách tăng doanh thu bền vững mà không tốn thêm tiền quảng cáo.',
  },

  // =========================================================================
  // MAP 6 – TRẠM LAN TỎA (Siêu Nông Trại - Tâm lý & Về đích)
  // =========================================================================
  {
    id: 'q21',
    mapIndex: 5,
    questionIndexInMap: 0,
    type: 'single',
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Sau một tháng cao điểm chốt được nhiều đơn hàng lớn, điều gì giúp Sales, Marketing và các phòng ban gắn kết, hào hứng hơn cho vụ mùa tới?',
    options: [
      {
        id: 'a',
        text: 'Chỉ nhắc đến bộ phận nào đạt doanh số cao nhất, các phòng hỗ trợ phía sau tự xem báo cáo.',
      },
      {
        id: 'b',
        text: 'Lập tức giao chỉ tiêu mới cao hơn nữa mà không cần trao đổi lại kinh nghiệm tháng vừa qua.',
      },
      {
        id: 'c',
        text: 'Cùng ghi nhận đóng góp từng bộ phận, chia sẻ niềm vui đơn hàng và rút kinh nghiệm chung.',
      },
      {
        id: 'd',
        text: 'Mỗi phòng ban tự tổ chức tổng kết riêng biệt để tránh làm mất thời gian của nhau.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Mỗi đơn hàng thành công đều có công sức thầm lặng của R&D, QC, Kho, Kế toán, Marketing, Sales và CSKH.',
    explanation:
      'Ghi nhận và ăn mừng thành quả chung giúp các phòng ban hiểu rõ giá trị của nhau, tạo năng lượng tích cực để toàn đội enfarm bứt phá ở những mùa vụ tiếp theo.',
  },
  {
    id: 'q22',
    mapIndex: 5,
    questionIndexInMap: 1,
    type: 'single',
    timeLimitSec: 25,
    points: 100,
    prompt: 'Áp lực nào thường khiến nhân viên Sales trăn trở nhiều nhất trong tháng?',
    options: [
      { id: 'a', text: 'Khách hàng đã xem thông tin báo giá nhưng chưa phản hồi lại.' },
      { id: 'b', text: 'Khách hàng hỏi thông số kỹ thuật rồi tạm ngưng liên lạc.' },
      { id: 'c', text: 'Khách hàng hẹn lịch chuyển khoản nhưng sau nhiều ngày chưa thấy.' },
      { id: 'd', text: 'Ngày cuối tháng cận kề nhưng chỉ tiêu vẫn còn thiếu đúng 1 đơn.' },
    ],
    correctOptionIds: ['d'],
    hint: 'Cảm giác đứng ngay sát vạch đích KPI tháng nhưng vẫn thiếu một đơn hàng quyết định.',
    explanation:
      'Khoảnh khắc sát giờ chốt sổ cuối tháng mà chỉ thiếu 1 đơn hàng luôn là áp lực rất thật của đội Sales — sự hỗ trợ kịp lúc từ các phòng ban lúc này cực kỳ quý giá.',
  },
  {
    id: 'q23',
    mapIndex: 5,
    questionIndexInMap: 2,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Khi một nhà vườn dùng máy enfarm rất hiệu quả và khen ngợi nhiệt tình, các phòng ban nên cùng phối hợp làm gì để lan tỏa giá trị?',
    options: [
      {
        id: 'a',
        text: 'Chỉ cần cảm ơn ngắn gọn trong tin nhắn riêng của nhân viên chăm sóc khách hàng là đủ.',
      },
      {
        id: 'b',
        text: 'CSKH & Kỹ thuật ghi nhận kết quả thực tế gửi Marketing làm tư liệu cho Sales tư vấn.',
      },
      {
        id: 'c',
        text: 'Lưu kết quả đó vào báo cáo nội bộ cuối năm của riêng bộ phận Kỹ thuật và R&D.',
      },
      {
        id: 'd',
        text: 'Chờ đến khi nhà vườn đó giới thiệu thêm khách mới rồi mới bắt đầu hỏi thăm chi tiết.',
      },
    ],
    correctOptionIds: ['b'],
    hint: 'Một câu chuyện thành công thật tại vườn chính là "tài sản chung" giúp Marketing tạo niềm tin và Sales dễ tư vấn hơn gấp nhiều lần!',
    explanation:
      'Khi Kỹ thuật – CSKH chia sẻ hình ảnh và kết quả thực tế từ vườn, Marketing sẽ có nội dung chân thật nhất, còn Sales có bằng chứng rõ ràng để thuyết phục những bà con khác.',
  },
  {
    id: 'q24',
    mapIndex: 5,
    questionIndexInMap: 3,
    type: 'boss',
    timeLimitSec: 45,
    points: 200,
    prompt:
      '[BOSS VỀ ĐÍCH] Để enfarm có một đơn hàng thành công và giữ được khách hàng gắn bó nhiều vụ mùa, đâu là yếu tố quyết định nhất?',
    options: [
      {
        id: 'a',
        text: 'Phòng Marketing chạy thật nhiều quảng cáo ấn tượng để thu về lượng tin nhắn thật lớn.',
      },
      {
        id: 'b',
        text: 'Đội ngũ Sales liên tục giảm giá và chăm chỉ gọi điện chốt đơn bằng mọi cách có thể.',
      },
      {
        id: 'c',
        text: 'Mọi phòng ban phối hợp ăn ý từ tạo niềm tin, tư vấn, kiểm định, giao hàng đến CSKH.',
      },
      {
        id: 'd',
        text: 'Mỗi phòng ban chỉ cần tập trung hoàn thành đúng chỉ tiêu riêng của mình là đủ rồi.',
      },
    ],
    correctOptionIds: ['c'],
    hint: 'Không một phòng ban nào có thể tự đi hết hành trình từ lúc bà con biết tới enfarm cho đến khi tin dùng qua nhiều vụ mùa.',
    explanation:
      'Marketing mở đường, Sales kết nối và chốt giải pháp, Kỹ thuật/R&D đảm bảo giá trị, QC & Kho giao máy chuẩn xác, Kế toán hỗ trợ nhanh và CSKH đồng hành lâu dài — cả đội ngũ cùng nhau làm nên thành công của enfarm!',
  },
];
