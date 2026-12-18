import React, { useState } from 'react';
import { X, Database, Wifi } from 'lucide-react';
import { ExternalSyncConfig } from '../types/game';
import {
  loadExternalSyncConfig,
  saveExternalSyncConfig,
} from '../services/externalSyncConfig';

interface SyncConfigModalProps {
  onClose: () => void;
  onSaved: () => void;
}

export const SyncConfigModal: React.FC<SyncConfigModalProps> = ({
  onClose,
  onSaved,
}) => {
  const [config, setConfig] = useState<ExternalSyncConfig>(() =>
    loadExternalSyncConfig()
  );

  const handleSave = () => {
    saveExternalSyncConfig(config);
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#D5E1CA] rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E2EBD9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#306B1B]" />
            <h2 className="text-lg font-bold text-[#1D2B19]">
              Cấu hình Đồng bộ Thời gian thực
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#4B5E44] hover:bg-[#F1F6EC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          <div className="bg-[#EEF6EA] border border-[#306B1B]/25 rounded-xl p-4 text-xs text-[#1D2B19] space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-[#306B1B]">
              <Wifi className="w-4 h-4" />
              Sẵn sàng cho 27+ người chơi trên Vercel / Netlify với Firebase RTDB
            </div>
            <p className="text-[#4B5E44] leading-relaxed">
              Để chạy ổn định trên web thật cho 27 điện thoại cùng lúc, hãy mở file{' '}
              <code className="font-mono bg-white px-1 rounded">src/firebaseConfig.ts</code> và dán thông tin từ Firebase Console (hoặc dán nhanh Database URL ở tab <strong>Firebase RTDB</strong> bên dưới). Khi chạy local hoặc chưa gắn Firebase, hệ thống tự dùng WebSocket / <code className="font-mono bg-white px-1 rounded">BroadcastChannel</code>.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5E44] mb-2">
              Chọn chế độ đồng bộ
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'builtin', label: 'Mặc định (Config / WS)' },
                { id: 'firebase', label: 'Firebase RTDB' },
                { id: 'supabase', label: 'Supabase' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      provider: item.id as ExternalSyncConfig['provider'],
                    }))
                  }
                  className={`py-2.5 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    config.provider === item.id
                      ? 'bg-[#306B1B] text-white border-[#306B1B]'
                      : 'bg-[#F9FBF7] text-[#4B5E44] border-[#D5E1CA]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {config.provider === 'firebase' && (
            <div className="space-y-3 border-t border-[#E2EBD9] pt-4">
              <p className="text-xs text-[#4B5E44] leading-relaxed">
                <strong>Cấu trúc nhánh đồng bộ chuẩn:</strong> <code className="font-mono bg-[#F1F6EC] px-1">/rooms/{'{pin}'}</code> gồm <code className="font-mono bg-[#F1F6EC] px-1">status</code>, <code className="font-mono bg-[#F1F6EC] px-1">questions</code>, <code className="font-mono bg-[#F1F6EC] px-1">players</code>, <code className="font-mono bg-[#F1F6EC] px-1">devices</code> (khóa cứng 1 thiết bị = 1 tài khoản) và <code className="font-mono bg-[#F1F6EC] px-1">antiCheatLogs</code>.
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#1D2B19] mb-1">
                  Database URL
                </label>
                <input
                  type="url"
                  placeholder="https://enfarm-game-default-rtdb.asia-southeast1.firebasedatabase.app"
                  value={config.firebaseDatabaseUrl}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, firebaseDatabaseUrl: e.target.value }))
                  }
                  className="w-full border border-[#D5E1CA] rounded-lg px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2B19] mb-1">
                  Database Secret / Auth Token (tùy chọn)
                </label>
                <input
                  type="password"
                  placeholder="Dán token nếu bật rule xác thực"
                  value={config.firebaseApiKey}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, firebaseApiKey: e.target.value }))
                  }
                  className="w-full border border-[#D5E1CA] rounded-lg px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          )}

          {config.provider === 'supabase' && (
            <div className="space-y-3 border-t border-[#E2EBD9] pt-4">
              <p className="text-xs text-[#4B5E44]">
                <strong>Hướng dẫn nhanh Supabase:</strong> Tạo bảng <code className="font-mono bg-[#F1F6EC] px-1">enfarm_rooms</code> gồm 2 cột <code className="font-mono bg-[#F1F6EC] px-1">pin (text primary key)</code> và <code className="font-mono bg-[#F1F6EC] px-1">state (jsonb)</code>, sau đó dán Project URL & Anon Key.
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#1D2B19] mb-1">
                  Supabase Project URL
                </label>
                <input
                  type="url"
                  placeholder="https://xxxxx.supabase.co"
                  value={config.supabaseUrl}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, supabaseUrl: e.target.value }))
                  }
                  className="w-full border border-[#D5E1CA] rounded-lg px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2B19] mb-1">
                  Supabase Anon Public Key
                </label>
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={config.supabaseAnonKey}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, supabaseAnonKey: e.target.value }))
                  }
                  className="w-full border border-[#D5E1CA] rounded-lg px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#F9FBF7] border-t border-[#E2EBD9] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#D5E1CA] text-[#4B5E44] bg-white hover:bg-[#F1F6EC] cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#306B1B] text-white hover:bg-[#255414] cursor-pointer"
          >
            Áp dụng cấu hình
          </button>
        </div>
      </div>
    </div>
  );
};
