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
    timeLimitSec: 25,
    points: 100,
    prompt:
      'Một Sales bán cho 10 khách hàng, mỗi khách 1 máy. Một Sales khác bán cho 1 khách hàng mua 10 máy. Ai đang có nhiều khách hàng hơn?',
    options: [
      { id: 'a', text: 'Sales thứ nhất có nhiều khách hàng hơn.' },
      { id: 'b', text: 'Sales thứ hai có nhiều khách hàng hơn.' },
      { id: 'c', text: 'Hai người có số khách hàng bằng nhau.' },
      { id: 'd', text: 'Chưa đủ thông tin để so sánh hai người.' },
    ],
    correctOptionIds: ['a'],
    hint: 'Câu hỏi hỏi về "số lượng khách hàng" chứ không hỏi tổng số máy bán ra.',
    explanation:
      'Cùng bán được 10 máy nhưng Sales thứ nhất phục vụ 10 nhà vườn lẻ, còn Sales thứ hai phục vụ 1 khách hàng mua số lượng lớn (đại lý/trang trại lớn).',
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
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Khách hàng nói: "Để anh suy nghĩ thêm nhé!" Theo phản xạ của một Sales chuyên nghiệp, câu tiếp theo nên là gì?',
    options: [
      {
        id: 'a',
        text: 'Dạ, vậy khi nào anh cân nhắc xong thì chủ động nhắn lại cho em nhé ạ.',
      },
      {
        id: 'b',
        text: 'Dạ, anh đang băn khoăn nhất về giá, tính năng hay hiệu quả sử dụng ạ?',
      },
      {
        id: 'c',
        text: 'Dạ, vậy em xin phép dừng cuộc trao đổi hôm nay tại đây, cảm ơn anh ạ.',
      },
      {
        id: 'd',
        text: 'Dạ, em gửi thêm bộ tài liệu thông số để anh nghiên cứu kỹ trước nhé ạ.',
      },
    ],
    correctOptionIds: ['b'],
    hint: '"Để anh suy nghĩ" thường là cách từ chối lịch sự — hãy hỏi nhẹ nhàng để biết khách còn vướng mắc điều gì.',
    explanation:
      'Đặt câu hỏi mở về điểm khách còn băn khoăn (giá, tính năng hay hiệu quả thực tế) giúp Sales hiểu đúng nỗi lo của nhà vườn và giải đáp kịp thời.',
  },
  {
    id: 'q11',
    mapIndex: 2,
    questionIndexInMap: 2,
    type: 'single',
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Khi khách hàng hỏi vui: "Máy này đo có biết đất nhà anh có giàu lên không em?", Sales nên trả lời thế nào cho khéo léo và đúng chuyên môn?',
    options: [
      {
        id: 'a',
        text: 'Dạ máy đo chuẩn độ màu mỡ của đất để anh bón đúng phân, tiết kiệm chi phí và tăng lời ạ!',
      },
      {
        id: 'b',
        text: 'Dạ máy chỉ đo thông số kỹ thuật pH và NPK thôi, còn hiệu quả kinh tế thì tùy thuộc mùa vụ ạ.',
      },
      {
        id: 'c',
        text: 'Dạ anh cứ đầu tư máy là vụ mùa năm nay chắc chắn năng suất cao hơn hẳn năm ngoái ngay ạ.',
      },
      {
        id: 'd',
        text: 'Dạ thiết bị này tích hợp công nghệ hiện đại nên hỗ trợ phân tích gần như mọi chỉ số vườn ạ.',
      },
    ],
    correctOptionIds: ['a'],
    hint: 'Vừa bắt nhịp vui vẻ với câu đùa của khách, vừa khéo léo dẫn về lợi ích tiết kiệm phân bón và tăng lợi nhuận.',
    explanation:
      'Câu trả lời tạo thiện cảm gần gũi với nhà vườn, đồng thời nhấn mạnh đúng lợi ích cốt lõi của máy đo enfarm: giảm lãng phí phân bón, nâng cao hiệu quả kinh tế.',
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
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Cùng một lúc, Sales nhận được 3 tin nhắn: Khách A hỏi báo giá, Khách B báo "Anh đang chuyển khoản", Khách C hỏi "Có giảm thêm không?". Ai cần được ưu tiên trả lời trước?',
    options: [
      { id: 'a', text: 'Ưu tiên Khách A đang hỏi bảng báo giá.' },
      { id: 'b', text: 'Ưu tiên Khách B đang chuẩn bị chuyển khoản.' },
      { id: 'c', text: 'Ưu tiên Khách C đang hỏi giảm giá thêm.' },
      { id: 'd', text: 'Trả lời tuần tự từng người từ trên xuống dưới.' },
    ],
    correctOptionIds: ['b'],
    hint: 'Khách nào đang ở ngay bước thanh toán cuối cùng và cần xác nhận tức thì?',
    explanation:
      'Khách B đang chuyển khoản là giao dịch nóng nhất — ưu tiên hỗ trợ ngay để gửi đúng số tài khoản và xác nhận đơn kịp thời.',
  },
  {
    id: 'q14',
    mapIndex: 3,
    questionIndexInMap: 1,
    type: 'single',
    timeLimitSec: 35,
    points: 100,
    prompt:
      'Để có được 5 đơn hàng, một nhân viên Sales đã phải gọi 100 cuộc và chỉ có 20 khách chịu nghe máy. Tính trên 20 người nghe máy đó, tỷ lệ khách đồng ý mua là bao nhiêu?',
    options: [
      { id: 'a', text: 'Tỷ lệ đạt 5%.' },
      { id: 'b', text: 'Tỷ lệ đạt 10%.' },
      { id: 'c', text: 'Tỷ lệ đạt 20%.' },
      { id: 'd', text: 'Tỷ lệ đạt 25%.' },
    ],
    correctOptionIds: ['d'],
    hint: 'Lấy 5 khách mua hàng chia cho 20 khách nghe máy.',
    explanation:
      '5 / 20 = 25%! Con số này cho thấy đằng sau mỗi đơn hàng được chuyển sang Kho giao là hàng chục cuộc gọi kiên trì của đội Sales.',
  },
  {
    id: 'q15',
    mapIndex: 3,
    questionIndexInMap: 2,
    type: 'single',
    timeLimitSec: 30,
    points: 100,
    prompt: 'Câu nói nào của khách hàng là dấu hiệu rõ nhất cho thấy Sales sắp chốt được đơn?',
    options: [
      { id: 'a', text: '“Anh thấy sản phẩm này cũng khá hay đấy.”' },
      { id: 'b', text: '“Gửi anh thêm thông tin để tham khảo nhé.”' },
      { id: 'c', text: '“Bên em xuất hóa đơn VAT được không?”' },
      { id: 'd', text: '“Để anh trao đổi thêm với vài người quen.”' },
    ],
    correctOptionIds: ['c'],
    hint: 'Khi khách hỏi sang thủ tục thanh toán, hóa đơn hoặc lịch giao hàng nghĩa là họ đã muốn mua rồi.',
    explanation:
      'Hỏi về hóa đơn VAT hay hình thức thanh toán là tín hiệu mua hàng rõ ràng nhất vì khách đang chuẩn bị chuyển tiền thực tế.',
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
    timeLimitSec: 25,
    points: 100,
    prompt: 'Điều gì mang lại động lực lớn nhất cho một nhân viên Sales vào cuối ngày làm việc?',
    options: [
      { id: 'a', text: 'Danh sách khách hàng đã xem tin nhắn nhưng chưa phản hồi tiếp tục tăng.' },
      { id: 'b', text: 'Khách hàng hẹn sẽ cân nhắc thêm sau khi trao đổi lại với gia đình.' },
      { id: 'c', text: 'Khách hàng chốt đơn, hoàn tất thanh toán và hẹn hợp tác thêm vụ sau.' },
      { id: 'd', text: 'Hoàn thành đủ số lượng cuộc gọi trong ngày dù chưa phát sinh đơn mới.' },
    ],
    correctOptionIds: ['c'],
    hint: 'Phần thưởng tinh thần lớn nhất là khi khách tin tưởng xuống tiền và muốn gắn bó lâu dài với enfarm.',
    explanation:
      'Khách chốt đơn và hẹn mua thêm khẳng định rằng công sức tư vấn của Sales thực sự mang lại giá trị cho nhà vườn.',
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
    timeLimitSec: 30,
    points: 100,
    prompt:
      'Khách đã bày tỏ sự đồng thuận với giải pháp, nhưng ngay sau khi nhận báo giá chi tiết lại giữ im lặng. Khả năng nào Sales cần lưu tâm để chăm sóc tiếp phù hợp?',
    options: [
      { id: 'a', text: 'Khách hàng đang bận công việc mùa vụ nên chưa kịp mở tin nhắn.' },
      { id: 'b', text: 'Khách hàng cần tham khảo thêm ý kiến người thân hoặc đối tác.' },
      { id: 'c', text: 'Khách hàng đang đối chiếu thêm báo giá từ các đơn vị khác.' },
      { id: 'd', text: 'Khách hàng đang quan sát sự kiên nhẫn và mức độ tận tâm của Sales.' },
    ],
    correctOptionIds: ['d'],
    hint: 'Với thiết bị cần đồng hành nhiều năm, nhiều nhà vườn cố ý thử xem Sales có kiên trì hỗ trợ mình sau khi báo giá hay không.',
    explanation:
      'Thay vì bỏ cuộc khi khách im lặng sau báo giá, sự kiên nhẫn hỏi thăm nhẹ nhàng và gửi thêm thông tin hữu ích giúp ghi điểm tuyệt đối trong mắt nhà vườn.',
  },
  {
    id: 'q24',
    mapIndex: 5,
    questionIndexInMap: 3,
    type: 'boss',
    timeLimitSec: 40,
    points: 200,
    prompt:
      '[BOSS VỀ ĐÍCH] Trong buổi họp cuối tháng, Sales báo cáo có nhiều khách đã khen máy hay và đồng ý giá, nhưng cuối cùng vẫn chưa có đơn nào. Nguyên nhân thường gặp nhất là gì?',
    options: [
      {
        id: 'a',
        text: 'Khách đã ưng ý nhưng Sales thiếu bước chủ động đề nghị chốt lịch thanh toán và giao hàng.',
      },
      {
        id: 'b',
        text: 'Bộ phận Marketing gửi danh sách khách hàng sai thời điểm vụ mùa nên bà con chưa muốn mua.',
      },
      {
        id: 'c',
        text: 'Mức giá thiết bị chưa phù hợp nên khách hàng chỉ khen xã giao chứ không có nhu cầu thật.',
      },
      {
        id: 'd',
        text: 'Quy trình vận chuyển của bộ phận Kho quá chậm khiến khách hàng tự động hủy bỏ nhu cầu.',
      },
    ],
    correctOptionIds: ['a'],
    hint: 'Khách đã khen hay VÀ đồng ý giá rồi — chỉ còn thiếu một lời đề nghị chốt đơn dứt khoát từ phía Sales.',
    explanation:
      'Hiểu sản phẩm và tư vấn nhiệt tình thôi chưa đủ: bước quan trọng nhất để khép lại hành trình của Sales là chủ động chốt thời điểm thanh toán và lịch giao hàng rõ ràng.',
  },
];
