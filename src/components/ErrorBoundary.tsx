import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Đã xảy ra sự cố hiển thị tạm thời.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Log safely without crashing the app
    try {
      console.error('[enfarm ErrorBoundary]', error, info.componentStack);
    } catch {
      // ignore console issues
    }
  }

  private handleReloadAndResume = () => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false, errorMessage: '' });
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[#F4FBF2] flex items-center justify-center p-5 text-[#142912]">
          <div className="max-w-md w-full bg-white border-2 border-[#86EFAC] rounded-3xl p-6 text-center space-y-4 shadow-lg">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-extrabold text-[#166534]">
                Ứng dụng đang tạm nghỉ một chút
              </h1>
              <p className="text-sm text-[#4B5E44] leading-relaxed">
                Đừng lo! Điểm số và câu hỏi bạn đang làm dở đã được lưu an toàn trên thiết bị.
                Hãy bấm nút bên dưới để tiếp tục ngay.
              </p>
            </div>
            {this.state.errorMessage && (
              <div className="text-[11px] font-mono text-[#6B7B65] bg-[#F4FBF2] border border-[#DCFCE7] rounded-xl px-3 py-2 break-words">
                {this.state.errorMessage}
              </div>
            )}
            <button
              type="button"
              onClick={this.handleReloadAndResume}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#166534] via-[#22C55E] to-[#10B981] text-white font-display font-extrabold text-base inline-flex items-center justify-center gap-2 hover:brightness-105 cursor-pointer shadow-md"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tải lại &amp; Tiếp tục chơi</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
