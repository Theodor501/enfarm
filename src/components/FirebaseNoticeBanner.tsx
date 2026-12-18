import React from 'react';
import { AlertCircle, Settings } from 'lucide-react';
import { isFirebaseConfigured } from '../firebaseConfig';
import { loadExternalSyncConfig } from '../services/externalSyncConfig';

interface FirebaseNoticeBannerProps {
  onOpenConfig?: () => void;
}

export const FirebaseNoticeBanner: React.FC<FirebaseNoticeBannerProps> = ({
  onOpenConfig,
}) => {
  const ext = loadExternalSyncConfig();
  const hasCustomUrl =
    ext.provider === 'firebase' && ext.firebaseDatabaseUrl.trim().startsWith('https://');

  if (isFirebaseConfigured() || hasCustomUrl) {
    return null;
  }

  return (
    <div className="bg-[#FFFBEB] border-b border-[#FDE68A] px-4 py-2 text-xs text-[#92400E]">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0" />
          <span className="font-semibold leading-snug">
            Chưa gắn cấu hình Firebase Realtime Database trong{' '}
            <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded border border-[#FDE68A] text-[#78350F]">
              src/firebaseConfig.ts
            </code>
            . Hãy dán cấu hình từ Firebase Console để 27 người chơi qua mạng (vẫn chơi được{' '}
            <strong>Solo Test</strong> ngay).
          </span>
        </div>

        {onOpenConfig && (
          <button
            type="button"
            onClick={onOpenConfig}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#F59E0B]/50 text-[#92400E] font-bold hover:bg-[#FEF3C7] cursor-pointer shrink-0"
          >
            <Settings className="w-3.5 h-3.5" />
            Hướng dẫn gắn Firebase
          </button>
        )}
      </div>
    </div>
  );
};
