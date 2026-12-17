const vi = {
  skip: 'Đến nội dung chính', home: 'Trang chủ', play: 'Chơi', host: 'Mở phòng', create: 'Tạo quiz',
  discover: 'Khám phá', profile: 'Tài khoản', settings: 'Cài đặt', navigation: 'Điều hướng chính',
  menu: 'Menu', close: 'Đóng', offline: 'Bạn đang ngoại tuyến. Hãy kiểm tra kết nối rồi thử lại.',
  heroTop: 'Vào phòng.', heroAccent: 'Bắt sóng vui.', heroDescription: 'Một chiếc quiz, cả hội cùng chơi.',
  heroMore: 'Tạo câu hỏi của bạn, rủ người quen và để cuộc vui bắt đầu.',
  code: 'Mã phòng', codeHint: 'Nhập mã 8 chữ số do host gửi.', invalidCode: 'Mã phòng cần đúng 8 chữ số.',
  joinAction: 'Vào phòng', roomUnavailable: 'Tính năng vào phòng đang được phát triển.',
  nomi: 'Nomi trăng khuyết đeo khăn xanh', ticket: 'Cả hội vui to!', explore: 'Chủ đề quiz',
  science: 'Khoa học', gaming: 'Trò chơi', food: 'Ẩm thực', login: 'Đăng nhập', logout: 'Đăng xuất',
  loginCopy: 'Dùng tài khoản để chuẩn bị cho việc mở phòng và tạo quiz.',
  google: 'Tiếp tục với Google', local: 'Đăng nhập thử trên máy', localNote: 'Danh tính thử nghiệm chỉ dùng trên máy này.',
  authUnavailable: 'Đăng nhập hiện chưa được cấu hình.', authError: 'Không thể đăng nhập. Hãy thử lại.',
  logoutPrompt: 'Đăng xuất khỏi phiên hiện tại?', cancel: 'Hủy', joined: 'Ngày tạo tài khoản',
  guestName: 'Người chơi LunarQuiz', loading: 'Đang tải…', retry: 'Thử lại', error: 'Không tải được trang',
  errorCopy: 'Kiểm tra kết nối rồi thử lại.', missing: 'Không tìm thấy trang', goHome: 'Về trang chủ',
  language: 'Ngôn ngữ', theme: 'Giao diện', dark: 'Tối', light: 'Sáng', appearance: 'Giao diện và ngôn ngữ',
  playTitle: 'Chơi cùng bạn bè', playCopy: 'Trải nghiệm chơi quiz đang được phát triển.',
  hostCopy: 'Tính năng mở phòng và điều khiển buổi chơi đang được phát triển.',
  createCopy: 'Trình soạn câu hỏi và lưu quiz đang được phát triển.',
  discoverCopy: 'Thư viện quiz đang được phát triển. Bạn có thể xem các chủ đề dự kiến bên dưới.',
  unavailable: 'Đang phát triển', signInFirst: 'Đăng nhập để xem tài khoản của bạn.',
  footer: 'Một vũ trụ, nhiều cuộc vui.', logOutError: 'Không thể đăng xuất. Hãy thử lại.',
  registration: 'Người chơi sẽ có thể tham gia khi có mã phòng mà không cần tài khoản.',
} as const;

export type Message = keyof typeof vi;
const en: Record<Message, string> = {
  skip: 'Skip to main content', home: 'Home', play: 'Play', host: 'Host', create: 'Create quiz',
  discover: 'Discover', profile: 'Account', settings: 'Settings', navigation: 'Main navigation',
  menu: 'Menu', close: 'Close', offline: 'You are offline. Check your connection and try again.',
  heroTop: 'Join the room.', heroAccent: 'Let the fun begin.', heroDescription: 'One quiz gets everyone playing.',
  heroMore: 'Write your questions, invite your friends and get the party started.',
  code: 'Room code', codeHint: 'Enter the eight-digit code from your host.', invalidCode: 'Enter exactly eight digits.',
  joinAction: 'Join room', roomUnavailable: 'Joining a room is in development.',
  nomi: 'Nomi, a crescent moon in a green scarf', ticket: 'Fun for everyone!', explore: 'Quiz topics',
  science: 'Science', gaming: 'Gaming', food: 'Food', login: 'Sign in', logout: 'Sign out',
  loginCopy: 'Sign in to set up your account for hosting and creating quizzes.',
  google: 'Continue with Google', local: 'Sign in locally', localNote: 'Test identities are available on this machine only.',
  authUnavailable: 'Sign-in is not configured yet.', authError: 'Could not sign in. Try again.',
  logoutPrompt: 'Sign out of this session?', cancel: 'Cancel', joined: 'Account created',
  guestName: 'LunarQuiz player', loading: 'Loading…', retry: 'Try again', error: 'Unable to load the page',
  errorCopy: 'Check your connection and try again.', missing: 'Page not found', goHome: 'Back to home',
  language: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light', appearance: 'Appearance and language',
  playTitle: 'Play with friends', playCopy: 'Quiz gameplay is in development.',
  hostCopy: 'Room creation and host controls are in development.',
  createCopy: 'The question editor and quiz storage are in development.',
  discoverCopy: 'The quiz library is in development. You can browse planned topics below.',
  unavailable: 'In development', signInFirst: 'Sign in to view your account.',
  footer: 'One universe, lots of fun.', logOutError: 'Could not sign out. Try again.',
  registration: 'Players will be able to join with a room code without creating an account.',
};

export const messages = { vi, en };
export type Locale = keyof typeof messages;
export const dateLabel = (value: number, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'medium' }).format(value);
export const numberLabel = (value: number, locale: Locale) =>
  new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US').format(value);
