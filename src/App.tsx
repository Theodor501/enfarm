import { useEffect, useState } from 'react';
import {
  Bot,
  Crown,
  Database,
  Lightbulb,
  Monitor,
  PlusCircle,
  Shirt,
  Shuffle,
  Smartphone,
  Sprout,
  Swords,
  User,
  Zap,
} from 'lucide-react';
import { ChibiAvatar, ChibiBossIcon, FullBodyRunnerChibi } from './components/ChibiAvatars';
import { FirebaseNoticeBanner } from './components/FirebaseNoticeBanner';
import { HostScreen } from './components/HostScreen';
import { PlayerScreen } from './components/PlayerScreen';
import { SyncConfigModal } from './components/SyncConfigModal';
import { OUTFITS } from './data/outfits';
import { AVATARS } from './data/questions';
import { AvatarId, OutfitId } from './types/game';
import { clearPlayerSession, loadPlayerSession } from './utils/sessionStorage';
import { soundFx } from './utils/soundFx';

type AppMode = 'home' | 'host' | 'player' | 'solo';

const PLAYER_NAME_KEY = 'enfarm_player_name_v1';

export default function App() {
  const [mode, setMode] = useState<AppMode>('home');
  const [initialPin, setInitialPin] = useState<string>('');
  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem(PLAYER_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>('sales');
  const [selectedOutfit, setSelectedOutfit] = useState<OutfitId>('enfarm_polo');
  const [showSyncModal, setShowSyncModal] = useState(false);

  const updatePlayerName = (next: string) => {
    setPlayerName(next);
    try {
      localStorage.setItem(PLAYER_NAME_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const pinFromUrl = params.get('pin');
      if (pinFromUrl && /^\d{6}$/.test(pinFromUrl.trim())) {
        setInitialPin(pinFromUrl.trim());
        setMode('player');
        return;
      }

      const savedSession = loadPlayerSession();
      if (savedSession && savedSession.status !== 'finished') {
        setInitialPin(savedSession.roomPin);
        if (savedSession.name) {
          setPlayerName(savedSession.name);
        }
        setSelectedAvatar(savedSession.avatarId);
        setSelectedOutfit(savedSession.outfitId);
        setMode('player');
      }
    } catch {
      // Safe fallback to home screen
    }
  }, []);

  if (mode === 'host') {
    return (
      <HostScreen
        onBackHome={() => {
          setMode('home');
        }}
      />
    );
  }

  if (mode === 'player' || mode === 'solo') {
    return (
      <PlayerScreen
        initialPin={initialPin}
        initialName={playerName.trim()}
        initialAvatar={selectedAvatar}
        initialOutfit={selectedOutfit}
        mode={mode}
        onNameChange={updatePlayerName}
        onBackHome={() => {
          clearPlayerSession();
          setInitialPin('');
          if (window.location.search) {
            window.history.replaceState({}, '', window.location.pathname);
          }
          setMode('home');
        }}
      />
    );
  }

  const activeAvatarMeta = AVATARS.find((a) => a.id === selectedAvatar) || AVATARS[0];
  const activeOutfitMeta = OUTFITS.find((o) => o.id === selectedOutfit) || OUTFITS[0];

  return (
    <div className="min-h-dvh bg-enfarm-pattern text-[#142912] flex flex-col">
      {/* Fresh Tech-Green Gradient Top Bar */}
      <header className="bg-gradient-to-r from-[#166534] via-[#228B22] to-[#10B981] text-white px-4 sm:px-6 py-3.5 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 sm:gap-6">
          <div className="font-display text-base sm:text-xl md:text-2xl font-extrabold tracking-tight flex items-center gap-2 min-w-0">
            <Sprout className="w-5 h-5 sm:w-6 sm:h-6 text-[#FEF08A] shrink-0" />
            <span className="truncate">enfarm: Hành Trình Chốt Đơn</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowSyncModal(true)}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white cursor-pointer whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" />
              Đồng bộ
            </button>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setMode('host');
              }}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs md:text-sm font-extrabold text-[#166534] bg-white rounded-xl hover:bg-[#ECFDF5] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <Monitor className="w-4 h-4" />
              Mở phòng Host
            </button>
          </div>
        </div>
      </header>

      <FirebaseNoticeBanner onOpenConfig={() => setShowSyncModal(true)} />

      {/* Minimalist Character Studio + Power-Ups + Boss Only */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col justify-center gap-6">
        {/* Primary 3D Chibi Character & Outfit Selection Studio */}
        <section className="bg-white border border-[#BBF7D0] rounded-3xl p-5 md:p-7 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Full-Body 3D Chibi Preview + Outfit Switcher + Play CTAs */}
          <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4 bg-gradient-to-b from-[#ECFDF5] to-[#F4FBF2] border border-[#86EFAC] rounded-2xl p-5">
            <FullBodyRunnerChibi
              avatarId={selectedAvatar}
              outfitId={selectedOutfit}
              size={146}
            />

            <div className="min-w-0 w-full">
              <h1 className="font-display text-2xl md:text-3xl font-extrabold text-[#142912] truncate px-2">
                {playerName.trim() || activeAvatarMeta.name}
              </h1>
              <div className="text-xs font-extrabold text-[#16A34A] mt-0.5 truncate">
                {playerName.trim()
                  ? `${activeAvatarMeta.name} · ${activeOutfitMeta.name}`
                  : activeOutfitMeta.name}
              </div>
            </div>

            {/* Player Name Input */}
            <div className="w-full space-y-1.5 text-left">
              <label
                htmlFor="home-player-name"
                className="text-xs font-extrabold text-[#166534] flex items-center justify-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Tên của bạn</span>
              </label>
              <input
                id="home-player-name"
                type="text"
                maxLength={28}
                placeholder="Nhập tên để hiển thị (VD: Minh - Sales)"
                value={playerName}
                onChange={(e) => updatePlayerName(e.target.value)}
                onFocus={(e) => {
                  const el = e.currentTarget;
                  window.setTimeout(() => {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 150);
                }}
                className="w-full h-11 rounded-xl border-2 border-[#86EFAC] bg-white px-3.5 text-center text-base sm:text-sm font-bold text-[#142912] placeholder:text-[#6B8F63] focus:outline-none focus:border-[#16A34A] shadow-2xs"
              />
            </div>

            {/* Outfit Switcher */}
            <div className="w-full space-y-2">
              <div className="text-xs font-extrabold text-[#166534] flex items-center justify-center gap-1.5">
                <Shirt className="w-3.5 h-3.5" />
                <span>Trang phục</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {OUTFITS.map((outfit) => {
                  const active = selectedOutfit === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setSelectedOutfit(outfit.id);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#166534] to-[#22C55E] text-white border-[#16A34A] shadow-xs'
                          : 'bg-white text-[#166534] border-[#BBF7D0] hover:border-[#22C55E]'
                      }`}
                    >
                      {outfit.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Play CTAs */}
            <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setMode('player');
                }}
                className="h-12 rounded-2xl bg-gradient-to-r from-[#166534] via-[#22C55E] to-[#10B981] text-white font-display font-extrabold text-sm hover:brightness-105 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Smartphone className="w-4 h-4" />
                Vào phòng chơi
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setMode('solo');
                }}
                className="h-12 rounded-2xl bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A] border-2 border-[#F59E0B] text-[#92400E] font-display font-extrabold text-sm hover:brightness-98 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                Chơi thử Solo
              </button>
            </div>
          </div>

          {/* Right: 6 Chibi 3D Character Picker */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-2xl font-extrabold text-[#142912]">
              Chọn nhân vật Chibi 3D
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AVATARS.map((av) => {
                const active = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedAvatar(av.id);
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-center flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      active
                        ? 'bg-gradient-to-b from-[#DCFCE7] to-[#ECFDF5] border-[#16A34A] ring-2 ring-[#22C55E]/30 scale-[1.02]'
                        : 'bg-[#F8FDF7] border-[#DCFCE7] hover:border-[#22C55E] hover:bg-white'
                    }`}
                  >
                    <ChibiAvatar
                      avatarId={av.id}
                      outfitId={selectedOutfit}
                      size={78}
                    />
                    <div className="text-xs font-extrabold text-[#142912] leading-tight">
                      {av.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bold Highlighted Functions + Boss & Timing Only */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Functions Card: Big Titles + Short Concise Explanations */}
          <div className="lg:col-span-7 bg-white border border-[#BBF7D0] rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-md">
            <div className="font-display text-xl font-extrabold text-[#166534]">
              Chức năng hỗ trợ
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl border-2 border-[#38BDF8] bg-gradient-to-br from-[#F0F9FF] to-[#E0F2FE]">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#0284C7] shrink-0" />
                  <span className="font-display text-lg font-extrabold text-[#0C4A6E]">
                    50 / 50
                  </span>
                </div>
                <div className="text-xs font-bold text-[#0369A1] mt-1">
                  Loại bỏ ngay 2 đáp án sai
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border-2 border-[#FBBF24] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-[#D97706] shrink-0" />
                  <span className="font-display text-lg font-extrabold text-[#78350F]">
                    Gợi ý
                  </span>
                </div>
                <div className="text-xs font-bold text-[#92400E] mt-1">
                  Mở mẹo tư duy chuyên gia
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border-2 border-[#22C55E] bg-gradient-to-br from-[#ECFDF5] to-[#DCFCE7]">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <span className="font-display text-lg font-extrabold text-[#14532D]">
                    Nhân 1.5đ
                  </span>
                </div>
                <div className="text-xs font-bold text-[#15803D] mt-1">
                  Nhân 1.5 điểm câu hiện tại
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A] border-2 border-[#F59E0B] flex items-center gap-3">
                <PlusCircle className="w-6 h-6 text-[#B45309] shrink-0" />
                <div>
                  <div className="font-display text-base font-extrabold text-[#78350F]">
                    +100 Điểm
                  </div>
                  <div className="text-xs font-bold text-[#92400E]">
                    Dạng 1 thưởng diệt Boss
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#DCFCE7] to-[#BBF7D0] border-2 border-[#22C55E] flex items-center gap-3">
                <Shuffle className="w-6 h-6 text-[#166534] shrink-0" />
                <div>
                  <div className="font-display text-base font-extrabold text-[#14532D]">
                    Random +1 Chức năng
                  </div>
                  <div className="text-xs font-bold text-[#166534]">
                    Dạng 2 thưởng diệt Boss
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Boss & Boss Timing Only */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#7C2D12] via-[#9A3412] to-[#D97706] text-white rounded-3xl p-6 flex items-center gap-4 boss-fire-frame">
            <div className="animate-boss-float shrink-0">
              <ChibiBossIcon size={88} />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#FDE68A]">
                <Swords className="w-4 h-4" />
                <span>BOSS SÂU BỆNH · 200 ĐIỂM</span>
              </div>
              <div className="font-display text-2xl font-extrabold leading-tight">
                Xuất hiện cuối mỗi Trạm
              </div>
              <div className="font-mono text-sm font-extrabold text-[#FEF08A] tabular-nums">
                Câu 4 · 8 · 12 · 16 · 20 · 24
              </div>
            </div>
          </div>
        </section>
      </main>

      {showSyncModal && (
        <SyncConfigModal
          onClose={() => setShowSyncModal(false)}
          onSaved={() => {}}
        />
      )}
    </div>
  );
}
