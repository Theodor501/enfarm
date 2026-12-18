import React from 'react';
import { Flame, ShieldAlert, Swords, Zap } from 'lucide-react';
import { MAP_STATIONS } from '../data/questions';
import { AvatarId, OutfitId, QuestionType } from '../types/game';
import { ChibiBossIcon, FullBodyRunnerChibi, RunnerMood } from './ChibiAvatars';

interface DurianEnemyMeta {
  name: string;
  tag: string;
  color: string;
  kind: 'bug' | 'fungus' | 'worm' | 'mite' | 'boss';
}

const ENEMIES: DurianEnemyMeta[] = [
  { name: 'Rệp Sáp Hại Trái', tag: 'Sâu hại', color: '#E11D48', kind: 'bug' },
  { name: 'Bệnh Đốm Rong', tag: 'Nấm bệnh', color: '#65A30D', kind: 'fungus' },
  { name: 'Bệnh Vàng Lá Thối Rễ', tag: 'Bệnh rễ', color: '#D97706', kind: 'fungus' },
  { name: 'SIÊU BOSS: Xì Mủ Thân Chúa', tag: 'BOSS TRẠM 1', color: '#B91C1C', kind: 'boss' },

  { name: 'Bọ Trĩ Hại Bông', tag: 'Sâu hại', color: '#9333EA', kind: 'bug' },
  { name: 'Bệnh Thán Thư Lá', tag: 'Nấm bệnh', color: '#B45309', kind: 'fungus' },
  { name: 'Nhện Đỏ Sầu Riêng', tag: 'Chích hút', color: '#DC2626', kind: 'mite' },
  { name: 'SIÊU BOSS: Sâu Đục Trái Vương', tag: 'BOSS TRẠM 2', color: '#B91C1C', kind: 'boss' },

  { name: 'Rầy Nhảy Chích Hút', tag: 'Sâu hại', color: '#0D9488', kind: 'bug' },
  { name: 'Bệnh Nứt Thân Chảy Nhựa', tag: 'Nấm bệnh', color: '#7C2D12', kind: 'fungus' },
  { name: 'Bọ Xít Muỗi Hại Quả', tag: 'Sâu hại', color: '#4F46E5', kind: 'bug' },
  { name: 'SIÊU BOSS: Rầy Nhảy Bão Táp', tag: 'BOSS TRẠM 3', color: '#B91C1C', kind: 'boss' },

  { name: 'Sâu Ăn Bông Sầu Riêng', tag: 'Sâu hại', color: '#15803D', kind: 'worm' },
  { name: 'Bệnh Cháy Lá Chết Ngọn', tag: 'Nấm bệnh', color: '#9A3412', kind: 'fungus' },
  { name: 'Tuyến Trùng Hại Rễ', tag: 'Ký sinh', color: '#BE123C', kind: 'worm' },
  { name: 'SIÊU BOSS: Thối Rễ Đại Đế', tag: 'BOSS TRẠM 4', color: '#B91C1C', kind: 'boss' },

  { name: 'Bệnh Nấm Hồng Cành', tag: 'Nấm bệnh', color: '#DB2777', kind: 'fungus' },
  { name: 'Sâu Đục Cành Sầu Riêng', tag: 'Sâu hại', color: '#854D0E', kind: 'worm' },
  { name: 'Bệnh Thối Trái Phytophthora', tag: 'Nấm bệnh', color: '#7F1D1D', kind: 'fungus' },
  { name: 'SIÊU BOSS: Nấm Hồng Hủy Diệt', tag: 'BOSS TRẠM 5', color: '#B91C1C', kind: 'boss' },

  { name: 'Bệnh Phấn Trắng Bông', tag: 'Nấm bệnh', color: '#0284C7', kind: 'fungus' },
  { name: 'Mọt Đục Thân Cành', tag: 'Sâu hại', color: '#57534E', kind: 'bug' },
  { name: 'Bệnh Khô Đọt Non', tag: 'Nấm bệnh', color: '#CA8A04', kind: 'fungus' },
  { name: 'SIÊU BOSS: Liên Minh Sâu Bệnh', tag: 'BOSS CUỐI', color: '#B91C1C', kind: 'boss' },
];

const PestSvg: React.FC<{ enemy: DurianEnemyMeta; size?: number }> = ({
  enemy,
  size = 64,
}) => {
  if (enemy.kind === 'boss') {
    return <ChibiBossIcon size={size} />;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="#FEF2F2" stroke={enemy.color} strokeWidth="2.5" />
      {enemy.kind === 'bug' && (
        <g>
          <path d="M26 42 L16 35 M24 54 L14 54 M26 66 L17 73" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
          <path d="M74 42 L84 35 M76 54 L86 54 M74 66 L83 73" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="50" cy="54" rx="22" ry="25" fill={enemy.color} stroke="#1F2937" strokeWidth="2" />
          <circle cx="42" cy="48" r="4" fill="#FEF08A" />
          <circle cx="58" cy="48" r="4" fill="#FEF08A" />
          <circle cx="42" cy="48" r="1.8" fill="#111827" />
          <circle cx="58" cy="48" r="1.8" fill="#111827" />
          <path d="M43 61 Q50 56 57 61" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {enemy.kind === 'fungus' && (
        <g>
          <circle cx="28" cy="30" r="4" fill={enemy.color} opacity="0.6" />
          <circle cx="72" cy="30" r="5" fill={enemy.color} opacity="0.6" />
          <circle cx="76" cy="68" r="3.5" fill={enemy.color} opacity="0.6" />
          <path d="M22 52 C22 24, 78 24, 78 52 Z" fill={enemy.color} stroke="#1F2937" strokeWidth="2" />
          <circle cx="38" cy="38" r="4.5" fill="#FEF3C7" />
          <circle cx="58" cy="35" r="3.5" fill="#FEF3C7" />
          <rect x="37" y="52" width="26" height="24" rx="9" fill="#FDE68A" stroke="#1F2937" strokeWidth="2" />
          <circle cx="44" cy="60" r="2.5" fill="#111827" />
          <circle cx="56" cy="60" r="2.5" fill="#111827" />
          <path d="M45 68 L50 65 L55 68" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {(enemy.kind === 'worm' || enemy.kind === 'mite') && (
        <g>
          <circle cx="30" cy="60" r="11" fill={enemy.color} stroke="#1F2937" strokeWidth="1.8" />
          <circle cx="45" cy="55" r="13" fill={enemy.color} stroke="#1F2937" strokeWidth="1.8" />
          <circle cx="62" cy="50" r="16" fill={enemy.color} stroke="#1F2937" strokeWidth="2" />
          <circle cx="58" cy="46" r="3.2" fill="#FFFFFF" />
          <circle cx="68" cy="46" r="3.2" fill="#FFFFFF" />
          <circle cx="58.5" cy="46" r="1.5" fill="#111827" />
          <circle cx="68.5" cy="46" r="1.5" fill="#111827" />
          <path d="M56 55 Q63 59 69 55" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

export type BattleOutcome = 'idle' | 'correct' | 'wrong';

interface BattleArenaProps {
  questionIndex: number;
  totalQuestions: number;
  questionType: QuestionType;
  avatarId: AvatarId;
  outfitId: OutfitId;
  playerName: string;
  battleOutcome?: BattleOutcome;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  questionIndex,
  totalQuestions,
  questionType,
  avatarId,
  outfitId,
  playerName,
  battleOutcome = 'idle',
}) => {
  const enemy = ENEMIES[questionIndex % ENEMIES.length];
  const isBoss = questionType === 'boss' || enemy.kind === 'boss';
  const perMap = Math.max(1, Math.ceil(totalQuestions / 6));
  const currentStationIdx = Math.min(5, Math.floor(questionIndex / perMap));

  const runnerMood: RunnerMood =
    battleOutcome === 'correct'
      ? 'attack'
      : battleOutcome === 'wrong'
      ? 'tired'
      : 'running';

  return (
    <div
      className={`rounded-2xl relative overflow-hidden transition-all border ${
        isBoss
          ? 'bg-gradient-to-br from-[#7C2D12] via-[#9A3412] to-[#B45309] text-white boss-fire-frame border-[#F59E0B]'
          : 'bg-gradient-to-br from-[#165B1A] via-[#277D26] to-[#10B981] text-white border-[#22C55E]/40 shadow-md'
      }`}
    >
      {/* Top 1–6 Action Motion Station Bar */}
      <div className="relative z-20 px-3.5 pt-3 pb-2 border-b border-white/15 bg-black/15">
        <div className="flex items-center justify-between gap-1 relative">
          <div className="absolute left-3 right-3 top-3 h-1 bg-white/25 rounded-full z-0" />
          <div
            className="absolute left-3 top-3 h-1 bg-[#FDE047] rounded-full z-0 transition-all duration-300"
            style={{ width: `${(currentStationIdx / 5) * 92}%` }}
          />
          {MAP_STATIONS.map((st, idx) => {
            const isCurrent = idx === currentStationIdx;
            const isPassed = idx < currentStationIdx;
            return (
              <div key={st.index} className="relative z-10 flex flex-col items-center w-12">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] font-extrabold border-2 transition-transform ${
                    isCurrent
                      ? 'bg-[#FDE047] border-white text-[#142912] scale-115 shadow'
                      : isPassed
                      ? 'bg-[#4ADE80] border-white text-[#064E3B]'
                      : 'bg-black/25 border-white/40 text-white/80'
                  }`}
                >
                  {idx + 1}
                </div>
                <span
                  className={`mt-1 text-[10px] text-center leading-tight truncate max-w-[56px] ${
                    isCurrent ? 'font-extrabold text-[#FEF08A]' : 'text-white/75'
                  }`}
                >
                  {st.name.replace('Trạm ', '')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Boss Alert Strip */}
      {isBoss && (
        <div className="relative z-20 px-3 py-1.5 bg-red-950/50 border-b border-[#FDE047]/30 flex items-center justify-center gap-2 text-center">
          <Swords className="w-4 h-4 text-[#FDE047] shrink-0" />
          <span className="text-xs font-extrabold text-[#FEF08A]">
            Boss đang đến! Hãy trả lời đúng để tiêu diệt Boss và nhận thưởng
          </span>
        </div>
      )}

      {/* Continuous Leftward Scrolling Road & Agritech Scenery */}
      <div className="relative h-[126px] md:h-[138px] overflow-hidden flex items-end justify-between px-3 md:px-5 pb-2">
        {/* Continuous Leftward-Moving Sky & Field Horizon */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-[200%] flex animate-road-scroll opacity-45"
          aria-hidden="true"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="w-1/2 h-full relative">
              {/* Scrolling Farm Bushes & Tech Poles */}
              <svg viewBox="0 0 400 130" preserveAspectRatio="none" className="w-full h-full">
                <circle cx="45" cy="90" r="22" fill="#86EFAC" opacity="0.35" />
                <circle cx="145" cy="88" r="26" fill="#BBF7D0" opacity="0.28" />
                <circle cx="265" cy="92" r="20" fill="#86EFAC" opacity="0.35" />
                <circle cx="355" cy="86" r="24" fill="#BBF7D0" opacity="0.28" />
                {/* Road surface */}
                <rect x="0" y="96" width="400" height="34" fill="#064E3B" opacity="0.45" />
                {/* Moving Road Dashes */}
                <rect x="15" y="110" width="32" height="4" rx="2" fill="#FEF08A" opacity="0.7" />
                <rect x="95" y="110" width="32" height="4" rx="2" fill="#FEF08A" opacity="0.7" />
                <rect x="175" y="110" width="32" height="4" rx="2" fill="#FEF08A" opacity="0.7" />
                <rect x="255" y="110" width="32" height="4" rx="2" fill="#FEF08A" opacity="0.7" />
                <rect x="335" y="110" width="32" height="4" rx="2" fill="#FEF08A" opacity="0.7" />
              </svg>
            </div>
          ))}
        </div>

        {/* Rising Fire Flames on Boss */}
        {isBoss && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-11 flex justify-around items-end opacity-65 z-10"
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <Flame
                key={i}
                className="w-7 h-7 text-[#FDE047] fill-[#F97316] animate-flame"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
        )}

        {/* Left: Full-Body Unboxed 3D Chibi Running with enfarm F Sensor */}
        <div className="relative z-20 flex items-end gap-1.5">
          <FullBodyRunnerChibi
            avatarId={avatarId}
            outfitId={outfitId}
            mood={runnerMood}
            size={98}
          />
          <div className="hidden sm:block pb-3">
            <div className="text-xs font-extrabold drop-shadow-xs truncate max-w-[100px]">
              {playerName}
            </div>
            <div className="text-[10px] font-bold text-[#FEF08A]">
              {battleOutcome === 'wrong'
                ? 'Đang thấm mệt...'
                : battleOutcome === 'correct'
                ? 'Kích hoạt enfarm F!'
                : 'enfarm F'}
            </div>
          </div>
        </div>

        {/* Center: Electric Zap Bolt (on Correct) OR Sensor Scanning Wave */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center self-center px-1">
          {battleOutcome === 'correct' ? (
            <div className="w-full flex flex-col items-center gap-1 animate-electric-zap">
              <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#FEF08A] drop-shadow">
                <Zap className="w-4 h-4 fill-[#FDE047] text-[#FDE047]" />
                <span>XẸT ĐIỆN TIÊU DIỆT!</span>
              </div>
              <svg viewBox="0 0 140 34" className="w-full max-w-[140px] h-8">
                <polyline
                  points="0,18 28,6 46,24 76,5 96,26 126,10 140,17"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.65"
                />
                <polyline
                  points="0,18 28,6 46,24 76,5 96,26 126,10 140,17"
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          ) : battleOutcome === 'wrong' ? (
            <div className="text-[11px] font-extrabold text-[#FCA5A5] text-center">
              Sâu bệnh phản công!
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-1">
              <span className="text-[10px] font-mono font-bold text-[#DCFCE7]">
                {isBoss ? 'ĐỐI ĐẦU BOSS' : 'ĐANG CHẠY ĐUA'}
              </span>
              <div className="w-full max-w-[100px] h-2 rounded-full bg-black/25 overflow-hidden flex items-center">
                <div className="h-1.5 w-9 rounded-full bg-[#FDE047] animate-sensor-beam" />
              </div>
            </div>
          )}
        </div>

        {/* Right: Durian Pest / Disease Enemy */}
        <div className="relative z-20 flex items-end gap-2 text-right">
          <div className="pb-3 min-w-0">
            <div className="text-[10px] font-mono font-bold text-[#FDE68A]">
              {enemy.tag}
            </div>
            <div className="text-xs font-extrabold leading-tight max-w-[125px] truncate drop-shadow-xs">
              {enemy.name}
            </div>
          </div>
          <div
            className={
              battleOutcome === 'correct'
                ? 'animate-pest-zapped'
                : isBoss
                ? 'animate-boss-float'
                : 'animate-chibi-hop'
            }
          >
            <PestSvg enemy={enemy} size={isBoss ? 72 : 64} />
          </div>
        </div>
      </div>
    </div>
  );
};

export const BossWarningBadge: React.FC = () => (
  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309]">
    <ShieldAlert className="w-3.5 h-3.5" />
    Boss đang đến!
  </span>
);
