import React, { useId } from 'react';
import { AvatarId, OutfitId } from '../types/game';
import { getOutfitPalette, renderChibiHead } from './ChibiAvatars';

interface WaitingOrchardSceneProps {
  avatarId: AvatarId;
  outfitId?: OutfitId;
}

interface RoleActivityCopy {
  title: string;
  caption: string;
}

const ROLE_ACTIVITY_COPY: Record<AvatarId, RoleActivityCopy> = {
  agronomist: {
    title: 'Đang bón phân dưỡng gốc sầu riêng',
    caption: 'Bổ sung NPK cân đối giúp cây sầu riêng xanh lá, mập bông',
  },
  farmer: {
    title: 'Đang tưới nước mát cho vườn sầu riêng',
    caption: 'Canh độ ẩm vừa đủ dưới tán sầu riêng chờ giờ ra quân',
  },
  qc: {
    title: 'Đang sửa điện & kiểm tra trạm cảm biến',
    caption: 'Siết mạch tủ điện năng lượng mặt trời chuẩn từng chỉ số',
  },
  sales: {
    title: 'Đang ngồi dưới gốc sầu riêng tư vấn khách',
    caption: 'Nắm bắt nhu cầu nhà vườn và chuẩn bị chốt đơn rực rỡ',
  },
  marketer: {
    title: 'Đang ngồi dưới cây sầu riêng quay vlog',
    caption: 'Bắt trọn khoảnh khắc trái sầu riêng chín mọng lan tỏa thương hiệu',
  },
  cskh: {
    title: 'Đang ngồi dưới tán cây chăm mầm & nhắn tin',
    caption: 'Đồng hành tận tâm cùng nhà vườn trước giờ xuất phát',
  },
};

export const WaitingOrchardScene: React.FC<WaitingOrchardSceneProps> = ({
  avatarId,
  outfitId = 'enfarm_polo',
}) => {
  const uid = useId().replace(/:/g, '');
  const pal = getOutfitPalette(outfitId);
  const copy = ROLE_ACTIVITY_COPY[avatarId];

  const renderDurianFruit = (cx: number, cy: number, scale = 1, delay = '0s') => (
    <g
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
      style={{ animationDelay: delay }}
      className="animate-lobby-durian"
    >
      {/* Stem */}
      <path d="M0 -17 Q2 -23 0 -26" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      {/* Cute soft spikes */}
      <polygon
        points="0,-19 6,-15 13,-16 14,-9 19,-4 15,3 17,10 10,13 6,18 0,15 -6,18 -10,13 -17,10 -15,3 -19,-4 -14,-9 -13,-16 -6,-15"
        fill="#A3E635"
        stroke="#4D7C0F"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Chubby durian body */}
      <ellipse cx="0" cy="0" rx="13.5" ry="15" fill={`url(#${uid}-durian)`} />
      {/* Cute kawaii eyes & blush */}
      <circle cx="-4.5" cy="-1" r="1.7" fill="#1F2937" />
      <circle cx="4.5" cy="-1" r="1.7" fill="#1F2937" />
      <circle cx="-4" cy="-1.6" r="0.6" fill="#FFFFFF" />
      <circle cx="5" cy="-1.6" r="0.6" fill="#FFFFFF" />
      <ellipse cx="-7.5" cy="2.5" rx="2.2" ry="1.3" fill="#FDA4AF" opacity="0.85" />
      <ellipse cx="7.5" cy="2.5" rx="2.2" ry="1.3" fill="#FDA4AF" opacity="0.85" />
      <path d="M-2.8 3 Q0 5.8 2.8 3" fill="none" stroke="#365314" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );

  const renderOutfitTorso = (x: number, y: number, w = 32, h = 30) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="11" fill={pal.main} stroke={pal.dark} strokeWidth="1.8" />
      {outfitId === 'executive_vest' ? (
        <g>
          <path d={`M${x + 8} ${y + 1} L${x + w / 2} ${y + 17} L${x + w - 8} ${y + 1} Z`} fill="#FFFFFF" />
          <path d={`M${x + w / 2 - 1.5} ${y + 3} L${x + w / 2 + 1.5} ${y + 3} L${x + w / 2 + 1} ${y + 15} L${x + w / 2 - 1} ${y + 15} Z`} fill="#F59E0B" />
        </g>
      ) : outfitId === 'agri_armor' ? (
        <circle cx={x + w / 2} cy={y + 14} r="4.8" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.4" />
      ) : outfitId === 'field_jacket' ? (
        <g>
          <path d={`M${x + 8} ${y + 1} L${x + w / 2} ${y + 10} L${x + w - 8} ${y + 1} Z`} fill="#306B1B" />
          <line x1={x + w / 2} y1={y + 10} x2={x + w / 2} y2={y + h - 2} stroke="#FEF3C7" strokeWidth="1.8" />
        </g>
      ) : (
        <path d={`M${x + 8} ${y + 1} L${x + w / 2} ${y + 10} L${x + w - 8} ${y + 1} Z`} fill="#F9FBF7" />
      )}
    </g>
  );

  const renderRoleScene = () => {
    switch (avatarId) {
      // 1. Kỹ sư nông nghiệp: Đang bón phân dưỡng gốc cây sầu riêng
      case 'agronomist':
        return (
          <g>
            {/* Fertilizer bag with cute smile on soil */}
            <g transform="translate(262, 160)">
              <path
                d="M6 8 Q18 12 30 8 L33 34 Q18 39 3 34 Z"
                fill="#FEF3C7"
                stroke="#D97706"
                strokeWidth="1.8"
              />
              <path d="M9 8 L6 2 L14 6 L18 1 L22 6 L30 2 L27 8 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.4" />
              <rect x="8" y="15" width="20" height="11" rx="3" fill="#16A34A" />
              <text x="18" y="23" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#FFFFFF">
                NPK+
              </text>
            </g>

            {/* Nutrient granules falling onto durian tree roots */}
            <g className="animate-lobby-drop">
              <circle cx="156" cy="173" r="2.6" fill="#F59E0B" />
              <circle cx="164" cy="179" r="2.3" fill="#22C55E" />
              <circle cx="149" cy="181" r="2.2" fill="#FBBF24" />
              <circle cx="160" cy="186" r="2.4" fill="#4ADE80" />
            </g>

            {/* Cute baby sprout popping on soil */}
            <g transform="translate(148, 178)">
              <path d="M0 14 Q0 4 0 0" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="-5" cy="1" rx="5.5" ry="3" fill="#4ADE80" transform="rotate(-24 -5 1)" />
              <ellipse cx="5" cy="1" rx="5.5" ry="3" fill="#22C55E" transform="rotate(24 5 1)" />
            </g>

            {/* Character kneeling happily near tree trunk */}
            <ellipse cx="215" cy="202" rx="28" ry="6" fill="#14532D" opacity="0.2" />
            <g className="animate-chibi-hop">
              {/* Kneeling legs */}
              <rect x="197" y="182" width="16" height="12" rx="6" fill={pal.pants} />
              <rect x="215" y="182" width="16" height="12" rx="6" fill={pal.pants} />
              <rect x="190" y="190" width="15" height="8.5" rx="4" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.6" />
              <rect x="220" y="190" width="15" height="8.5" rx="4" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.6" />

              {/* Torso */}
              {renderOutfitTorso(198, 152, 32, 31)}

              {/* Left arm holding garden scoop sprinkling fertilizer */}
              <path d="M198 160 Q183 164 173 167" fill="none" stroke={pal.main} strokeWidth="9" strokeLinecap="round" />
              <circle cx="172" cy="167" r="4.8" fill={`url(#${uid}-skin)`} />
              {/* Cute scoop */}
              <g transform="translate(154, 160) rotate(-18)">
                <rect x="12" y="5" width="10" height="3.5" rx="1.7" fill="#92400E" />
                <path d="M0 3 Q6 -1 13 4 L12 10 Q5 12 0 7 Z" fill="#94A3B8" stroke="#475569" strokeWidth="1.2" />
              </g>

              {/* Right arm resting happily near bag */}
              <path d="M230 160 Q244 168 242 178" fill="none" stroke={pal.dark} strokeWidth="9" strokeLinecap="round" />
              <circle cx="242" cy="179" r="4.8" fill={`url(#${uid}-skin)`} />

              {/* Head */}
              <g transform="translate(164, 87)">
                {renderChibiHead(avatarId, `url(#${uid}-skin)`, `url(#${uid}-helmet)`, `url(#${uid}-hat)`, 'running')}
              </g>
            </g>
          </g>
        );

      // 2. Nông dân công nghệ: Đang tưới cây sầu riêng
      case 'farmer':
        return (
          <g>
            {/* Happy flowers drinking water near roots */}
            <g transform="translate(145, 186)">
              <path d="M0 10 Q-2 2 0 -4" stroke="#16A34A" strokeWidth="2" fill="none" />
              <circle cx="0" cy="-5" r="4.5" fill="#FDE047" />
              <circle cx="-4" cy="-5" r="2.2" fill="#FFFFFF" />
              <circle cx="4" cy="-5" r="2.2" fill="#FFFFFF" />
              <circle cx="0" cy="-9" r="2.2" fill="#FFFFFF" />
            </g>

            {/* Watering spray droplets */}
            <g className="animate-lobby-drop">
              <path d="M158 158 Q161 164 158 167 Q155 164 158 158 Z" fill="#38BDF8" />
              <path d="M149 164 Q152 170 149 173 Q146 170 149 164 Z" fill="#0EA5E9" />
              <path d="M165 166 Q168 172 165 175 Q162 172 165 166 Z" fill="#7DD3FC" />
              <path d="M154 176 Q157 182 154 185 Q151 182 154 176 Z" fill="#38BDF8" />
            </g>

            {/* Character standing joyfully watering the durian tree */}
            <ellipse cx="222" cy="204" rx="26" ry="5.5" fill="#14532D" opacity="0.2" />
            <g className="animate-chibi-hop">
              {/* Standing legs */}
              <rect x="207" y="177" width="11" height="20" rx="5.5" fill={pal.pants} />
              <rect x="223" y="177" width="11" height="20" rx="5.5" fill={pal.pants} />
              <rect x="203" y="193" width="16" height="8.5" rx="4.2" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.6" />
              <rect x="222" y="193" width="16" height="8.5" rx="4.2" fill="#FFFFFF" stroke={pal.main} strokeWidth="1.6" />

              {/* Torso */}
              {renderOutfitTorso(205, 148, 32, 31)}

              {/* Right arm on hip */}
              <path d="M237 156 Q249 164 241 174" fill="none" stroke={pal.dark} strokeWidth="9" strokeLinecap="round" />
              <circle cx="240" cy="174" r="4.8" fill={`url(#${uid}-skin)`} />

              {/* Left arm holding cute sky-blue watering can */}
              <path d="M205 156 Q191 159 184 155" fill="none" stroke={pal.main} strokeWidth="9" strokeLinecap="round" />
              <circle cx="184" cy="155" r="4.8" fill={`url(#${uid}-skin)`} />
              <g transform="translate(159, 140) rotate(-18)">
                <path d="M10 10 L-4 14 L-6 10 L10 15 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.3" />
                <ellipse cx="-6" cy="12" rx="2.2" ry="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.2" />
                <rect x="9" y="5" width="22" height="16" rx="6" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.6" />
                <path d="M24 6 Q34 1 32 14 Q31 18 29 17" fill="none" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
                {/* Cute face on watering can */}
                <circle cx="17" cy="13" r="1.3" fill="#0F172A" />
                <circle cx="23" cy="13" r="1.3" fill="#0F172A" />
                <path d="M18.5 15.5 Q20 17 21.5 15.5" fill="none" stroke="#0F172A" strokeWidth="1.1" strokeLinecap="round" />
              </g>

              {/* Head */}
              <g transform="translate(171, 83)">
                {renderChibiHead(avatarId, `url(#${uid}-skin)`, `url(#${uid}-helmet)`, `url(#${uid}-hat)`, 'running')}
              </g>
            </g>
          </g>
        );

      // 3. Kiểm soát chất lượng (QC): Đang sửa điện & kiểm tra trạm cảm biến dưới gốc cây
      case 'qc':
        return (
          <g>
            {/* Cable connecting durian soil probe to solar electrical sensor box */}
            <path
              d="M148 188 Q195 204 265 186"
              fill="none"
              stroke="#334155"
              strokeWidth="2.6"
              strokeDasharray="4 2"
            />
            <rect x="143" y="176" width="8" height="16" rx="2.5" fill="#1E293B" stroke="#22C55E" strokeWidth="1.5" />

            {/* Cute Mini Solar Electrical Cabinet Box */}
            <g transform="translate(263, 136)">
              {/* Pole */}
              <rect x="16" y="42" width="6" height="24" rx="2" fill="#475569" />
              {/* Mini Solar Panel on top */}
              <polygon points="4,8 34,2 40,12 10,18" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.4" />
              <line x1="15" y1="6" x2="21" y2="15" stroke="#93C5FD" strokeWidth="1" />
              <line x1="25" y1="4" x2="31" y2="13" stroke="#93C5FD" strokeWidth="1" />
              {/* Cabinet box */}
              <rect x="3" y="16" width="33" height="30" rx="5" fill="#F8FAFC" stroke="#0F766E" strokeWidth="2" />
              {/* Cute screen + LEDs */}
              <rect x="8" y="21" width="23" height="11" rx="2.5" fill="#064E3B" />
              <text x="19.5" y="29" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#4ADE80">
                OK ✓
              </text>
              <circle cx="11" cy="38" r="2.2" fill="#22C55E" className="animate-lobby-spark" />
              <circle cx="19" cy="38" r="2.2" fill="#F59E0B" />
              {/* Cute Lightning Bolt Badge */}
              <polygon points="29,34 26,39 29,39 27,43 32,37.5 29,37.5" fill="#FACC15" />
            </g>

            {/* Cute electric sparks near repair spot */}
            <g className="animate-lobby-spark" transform="translate(251, 152)">
              <polygon points="6,0 1,8 5,8 3,15 10,6 6,6" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.9" />
            </g>

            {/* QC Character crouching fixing the electrical sensor box */}
            <ellipse cx="204" cy="202" rx="27" ry="5.5" fill="#14532D" opacity="0.2" />
            <g className="animate-chibi-hop">
              {/* Crouching legs */}
              <rect x="187" y="182" width="16" height="12" rx="6" fill={pal.pants} />
              <rect x="206" y="182" width="16" height="12" rx="6" fill={pal.pants} />
              <rect x="182" y="190" width="15" height="8.5" rx="4" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.6" />
              <rect x="210" y="190" width="15" height="8.5" rx="4" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.6" />

              {/* Torso */}
              {renderOutfitTorso(188, 152, 32, 31)}

              {/* Left arm holding small diagnostic multimeter */}
              <path d="M188 160 Q176 168 182 176" fill="none" stroke={pal.dark} strokeWidth="9" strokeLinecap="round" />
              <circle cx="183" cy="176" r="4.8" fill={`url(#${uid}-skin)`} />

              {/* Right arm reaching out with cute wrench/screwdriver */}
              <path d="M220 160 Q235 164 244 162" fill="none" stroke={pal.main} strokeWidth="9" strokeLinecap="round" />
              <circle cx="245" cy="162" r="4.8" fill={`url(#${uid}-skin)`} />
              {/* Cute wrench */}
              <g transform="translate(244, 154) rotate(-25)">
                <rect x="0" y="4" width="15" height="4" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
                <path d="M13 2 A4 4 0 1 1 13 10 L15 7.5 L15 4.5 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1" />
              </g>

              {/* Head */}
              <g transform="translate(154, 87)">
                {renderChibiHead(avatarId, `url(#${uid}-skin)`, `url(#${uid}-helmet)`, `url(#${uid}-hat)`, 'running')}
              </g>
            </g>
          </g>
        );

      // 4. Chuyên viên Sales: Ngồi chill dưới gốc cây sầu riêng tư vấn chốt đơn
      case 'sales':
        return (
          <g>
            {/* Cozy checkered picnic mat under durian tree */}
            <ellipse cx="212" cy="197" rx="56" ry="12" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
            <ellipse cx="212" cy="197" rx="44" ry="8" fill="#FDE68A" opacity="0.7" />

            {/* Cute woven basket with mini durian + iced farm tea cup */}
            <g transform="translate(248, 173)">
              <rect x="0" y="8" width="22" height="14" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
              <circle cx="7" cy="6" r="6" fill="#A3E635" stroke="#4D7C0F" strokeWidth="1.3" />
              <circle cx="15" cy="7" r="5.5" fill="#84CC16" stroke="#4D7C0F" strokeWidth="1.3" />
            </g>

            {/* Floating happy chat & deal hearts */}
            <g className="animate-lobby-float-up" transform="translate(242, 126)">
              <rect x="0" y="0" width="26" height="17" rx="6" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.6" />
              <path d="M5 17 L8 21 L12 17 Z" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.3" />
              <path
                d="M13 13 C9 10, 7 7.5, 9 5.5 C10.5 4, 12.2 5, 13 6.2 C13.8 5, 15.5 4, 17 5.5 C19 7.5, 17 10, 13 13 Z"
                fill="#EF4444"
              />
            </g>

            {/* Sitting Sales Character under the tree */}
            <g className="animate-chibi-hop">
              {/* Cross-legged sitting pose */}
              <ellipse cx="195" cy="191" rx="14" ry="6.5" fill={pal.pants} />
              <ellipse cx="222" cy="191" rx="14" ry="6.5" fill={pal.pants} />
              <rect x="180" y="187" width="12" height="7" rx="3.5" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.4" />
              <rect x="225" y="187" width="12" height="7" rx="3.5" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.4" />

              {/* Torso */}
              {renderOutfitTorso(192, 156, 32, 31)}

              {/* Left arm relaxed on knee */}
              <path d="M192 164 Q181 174 188 182" fill="none" stroke={pal.dark} strokeWidth="9" strokeLinecap="round" />
              <circle cx="189" cy="182" r="4.8" fill={`url(#${uid}-skin)`} />

              {/* Right arm holding smartphone showing green chart */}
              <path d="M224 164 Q236 168 238 158" fill="none" stroke={pal.main} strokeWidth="9" strokeLinecap="round" />
              <circle cx="238" cy="158" r="4.8" fill={`url(#${uid}-skin)`} />
              <rect x="234" y="140" width="13" height="20" rx="3" fill="#0F172A" stroke="#22C55E" strokeWidth="1.5" />
              <polyline points="236,154 239,150 242,152 245,145" fill="none" stroke="#4ADE80" strokeWidth="1.6" strokeLinecap="round" />

              {/* Head */}
              <g transform="translate(158, 91)">
                {renderChibiHead(avatarId, `url(#${uid}-skin)`, `url(#${uid}-helmet)`, `url(#${uid}-hat)`, 'running')}
              </g>
            </g>
          </g>
        );

      // 5. Marketer: Ngồi dưới cây sầu riêng quay vlog & chụp ảnh trái sầu riêng cute
      case 'marketer':
        return (
          <g>
            {/* Cozy grass cushion under durian tree */}
            <ellipse cx="212" cy="197" rx="46" ry="10" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="1.8" />

            {/* Sparkling camera flash & floating likes */}
            <g className="animate-lobby-spark" transform="translate(168, 128)">
              <path d="M9 0 L11 6 L17 8 L11 10 L9 16 L7 10 L1 8 L7 6 Z" fill="#FDE047" stroke="#F59E0B" strokeWidth="1" />
            </g>
            <g className="animate-lobby-float-up" transform="translate(242, 122)">
              <circle cx="10" cy="10" r="9" fill="#FFFFFF" stroke="#EC4899" strokeWidth="1.5" />
              <path
                d="M10 14.5 C6.5 11.8, 5 9.5, 6.8 7.8 C8 6.6, 9.4 7.5, 10 8.5 C10.6 7.5, 12 6.6, 13.2 7.8 C15 9.5, 13.5 11.8, 10 14.5 Z"
                fill="#EC4899"
              />
            </g>

            {/* Sitting Marketer holding cute camera/vlog phone */}
            <g className="animate-chibi-hop">
              <ellipse cx="196" cy="191" rx="14" ry="6.5" fill={pal.pants} />
              <ellipse cx="223" cy="191" rx="14" ry="6.5" fill={pal.pants} />
              <rect x="181" y="187" width="12" height="7" rx="3.5" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.4" />
              <rect x="226" y="187" width="12" height="7" rx="3.5" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.4" />

              {renderOutfitTorso(193, 156, 32, 31)}

              {/* Both arms holding up cute camera pointed at durian tree */}
              <path d="M193 164 Q180 162 178 152" fill="none" stroke={pal.main} strokeWidth="9" strokeLinecap="round" />
              <path d="M225 164 Q236 168 232 177" fill="none" stroke={pal.dark} strokeWidth="9" strokeLinecap="round" />
              <circle cx="178" cy="152" r="4.8" fill={`url(#${uid}-skin)`} />
              <circle cx="232" cy="177" r="4.8" fill={`url(#${uid}-skin)`} />

              {/* Cute Pastel Camera */}
              <g transform="translate(160, 140) rotate(-10)">
                <rect x="0" y="3" width="22" height="15" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.6" />
                <rect x="7" y="0" width="8" height="3.5" rx="1.5" fill="#F59E0B" />
                <circle cx="11" cy="10.5" r="4.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.4" />
                <circle cx="17.5" cy="6.5" r="1.4" fill="#FEF08A" />
              </g>

              {/* Head */}
              <g transform="translate(159, 91)">
                {renderChibiHead(avatarId, `url(#${uid}-skin)`, `url(#${uid}-helmet)`, `url(#${uid}-hat)`, 'running')}
              </g>
            </g>
          </g>
        );

      // 6. CSKH: Ngồi dưới gốc cây chăm mầm sầu riêng non & nhắn tin hỗ trợ nhà vườn
      case 'cskh':
        return (
          <g>
            {/* Cute Potted Baby Durian Sprout */}
            <g transform="translate(152, 168)">
              <path d="M2 14 L22 14 L19 28 L5 28 Z" fill="#F97316" stroke="#9A3412" strokeWidth="1.5" />
              <rect x="0" y="11" width="24" height="4.5" rx="2" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
              <path d="M12 11 Q12 3 12 -1" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="7" cy="0" rx="5.5" ry="3" fill="#4ADE80" transform="rotate(-22 7 0)" />
              <ellipse cx="17" cy="0" rx="5.5" ry="3" fill="#22C55E" transform="rotate(22 17 0)" />
            </g>

            {/* Mist droplets watering baby sprout */}
            <g className="animate-lobby-drop">
              <circle cx="163" cy="156" r="2" fill="#38BDF8" />
              <circle cx="168" cy="161" r="1.8" fill="#7DD3FC" />
              <circle cx="158" cy="163" r="1.8" fill="#0EA5E9" />
            </g>

            {/* Floating warm 5-star care bubble */}
            <g className="animate-lobby-float-up" transform="translate(245, 126)">
              <rect x="0" y="0" width="32" height="17" rx="7" fill="#FFFFFF" stroke="#E11D48" strokeWidth="1.5" />
              <text x="16" y="11.5" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#E11D48">
                💚 5★
              </text>
            </g>

            {/* Sitting CSKH Character under tree */}
            <ellipse cx="215" cy="197" rx="44" ry="10" fill="#FFE4E6" stroke="#FB7185" strokeWidth="1.6" />
            <g className="animate-chibi-hop">
              <ellipse cx="198" cy="191" rx="14" ry="6.5" fill={pal.pants} />
              <ellipse cx="225" cy="191" rx="14" ry="6.5" fill={pal.pants} />
              <rect x="183" y="187" width="12" height="7" rx="3.5" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.4" />
              <rect x="228" y="187" width="12" height="7" rx="3.5" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.4" />

              {renderOutfitTorso(195, 156, 32, 31)}

              {/* Left arm holding cute mini mist sprayer */}
              <path d="M195 164 Q182 162 179 154" fill="none" stroke={pal.main} strokeWidth="9" strokeLinecap="round" />
              <circle cx="179" cy="154" r="4.8" fill={`url(#${uid}-skin)`} />
              <rect x="169" y="145" width="9" height="12" rx="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" />
              <rect x="171" y="142" width="5" height="3.5" rx="1" fill="#E0F2FE" />

              {/* Right arm holding support tablet */}
              <path d="M227 164 Q238 168 240 160" fill="none" stroke={pal.dark} strokeWidth="9" strokeLinecap="round" />
              <circle cx="240" cy="160" r="4.8" fill={`url(#${uid}-skin)`} />
              <rect x="236" y="146" width="15" height="18" rx="3" fill="#FFFFFF" stroke="#E11D48" strokeWidth="1.5" />
              <line x1="239" y1="152" x2="248" y2="152" stroke="#22C55E" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="239" y1="157" x2="246" y2="157" stroke="#FDA4AF" strokeWidth="1.8" strokeLinecap="round" />

              {/* Head */}
              <g transform="translate(161, 91)">
                {renderChibiHead(avatarId, `url(#${uid}-skin)`, `url(#${uid}-helmet)`, `url(#${uid}-hat)`, 'running')}
              </g>
            </g>
          </g>
        );
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="relative w-full overflow-hidden rounded-2xl border border-[#BBF7D0] bg-gradient-to-b from-[#E0F2FE] via-[#ECFDF5] to-[#DCFCE7] shadow-inner">
        <svg
          viewBox="0 0 360 220"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={copy.title}
        >
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="65%" stopColor="#E0F7FA" />
              <stop offset="100%" stopColor="#ECFDF5" />
            </linearGradient>
            <radialGradient id={`${uid}-sun`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FBBF24" />
            </radialGradient>
            <radialGradient id={`${uid}-skin`} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFF0E1" />
              <stop offset="65%" stopColor="#FCD8B6" />
              <stop offset="100%" stopColor="#E6B287" />
            </radialGradient>
            <linearGradient id={`${uid}-helmet`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#65C43E" />
              <stop offset="100%" stopColor="#275816" />
            </linearGradient>
            <linearGradient id={`${uid}-hat`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <radialGradient id={`${uid}-durian`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#D9F99D" />
              <stop offset="55%" stopColor="#A3E635" />
              <stop offset="100%" stopColor="#65A30D" />
            </radialGradient>
            <radialGradient id={`${uid}-canopy`} cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="65%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#15803D" />
            </radialGradient>
          </defs>

          {/* Soft Sky */}
          <rect x="0" y="0" width="360" height="220" fill={`url(#${uid}-sky)`} />

          {/* Happy Smiling Sun */}
          <g transform="translate(310, 34)">
            <circle cx="0" cy="0" r="24" fill="#FEF08A" opacity="0.45" />
            <circle cx="0" cy="0" r="16" fill={`url(#${uid}-sun)`} />
            <circle cx="-4" cy="-1.5" r="1.3" fill="#92400E" />
            <circle cx="4" cy="-1.5" r="1.3" fill="#92400E" />
            <path d="M-3 3 Q0 5.5 3 3" fill="none" stroke="#92400E" strokeWidth="1.2" strokeLinecap="round" />
          </g>

          {/* Fluffy Drifting Clouds */}
          <g className="animate-lobby-cloud" opacity="0.92">
            <g transform="translate(185, 24)">
              <ellipse cx="18" cy="14" rx="16" ry="9" fill="#FFFFFF" />
              <circle cx="12" cy="10" r="9" fill="#FFFFFF" />
              <circle cx="24" cy="9" r="10" fill="#FFFFFF" />
            </g>
            <g transform="translate(24, 22)" opacity="0.85">
              <ellipse cx="15" cy="12" rx="13" ry="7.5" fill="#FFFFFF" />
              <circle cx="12" cy="8" r="7.5" fill="#FFFFFF" />
              <circle cx="20" cy="9" r="7" fill="#FFFFFF" />
            </g>
          </g>

          {/* Distant Rolling Green Hills */}
          <path d="M0 164 Q85 134 185 156 T360 150 L360 220 L0 220 Z" fill="#BBF7D0" />
          <path d="M0 176 Q110 152 225 168 T360 164 L360 220 L0 220 Z" fill="#86EFAC" />

          {/* Cute Wooden Farm Fence in Background */}
          <g stroke="#B45309" strokeWidth="1.5" fill="#FDE68A" opacity="0.85">
            <rect x="278" y="148" width="6" height="20" rx="2" />
            <rect x="298" y="148" width="6" height="20" rx="2" />
            <rect x="318" y="148" width="6" height="20" rx="2" />
            <rect x="338" y="148" width="6" height="20" rx="2" />
            <rect x="272" y="153" width="76" height="3.5" rx="1.5" />
            <rect x="272" y="160" width="76" height="3.5" rx="1.5" />
          </g>

          {/* Foreground Sunny Meadow */}
          <path d="M0 184 Q180 170 360 186 L360 220 L0 220 Z" fill="#4ADE80" />
          <ellipse cx="145" cy="196" rx="84" ry="13" fill="#166534" opacity="0.12" />

          {/* Cute Wildflowers */}
          <g transform="translate(32, 198)">
            <circle cx="0" cy="0" r="3.5" fill="#FEF08A" />
            <circle cx="-3" cy="-2" r="2" fill="#FFFFFF" />
            <circle cx="3" cy="-2" r="2" fill="#FFFFFF" />
          </g>
          <g transform="translate(328, 195)">
            <circle cx="0" cy="0" r="3.5" fill="#FDE047" />
            <circle cx="-3" cy="-2" r="2" fill="#FBCFE8" />
            <circle cx="3" cy="-2" r="2" fill="#FBCFE8" />
          </g>

          {/* Rich Brown Soil Mound Around Durian Roots */}
          <ellipse cx="96" cy="190" rx="54" ry="11" fill="#92400E" />
          <ellipse cx="96" cy="188" rx="46" ry="8" fill="#B45309" />

          {/* LUSH KAWAII DURIAN TREE */}
          <g>
            {/* Trunk & Branches */}
            <path
              d="M78 189 Q84 146 82 108 L108 108 Q106 146 116 189 Q96 193 78 189 Z"
              fill="#92400E"
              stroke="#78350F"
              strokeWidth="2"
            />
            <path d="M90 124 Q65 108 55 96" stroke="#78350F" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M98 118 Q132 104 148 96" stroke="#78350F" strokeWidth="7.5" strokeLinecap="round" fill="none" />
            <path d="M94 142 Q98 158 96 174" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" fill="none" />

            {/* Fluffy Layered Canopy */}
            <circle cx="52" cy="86" r="34" fill="#15803D" />
            <circle cx="144" cy="84" r="34" fill="#15803D" />
            <circle cx="98" cy="56" r="42" fill="#16A34A" />
            <circle cx="62" cy="78" r="31" fill={`url(#${uid}-canopy)`} />
            <circle cx="136" cy="76" r="30" fill={`url(#${uid}-canopy)`} />
            <circle cx="98" cy="64" r="36" fill={`url(#${uid}-canopy)`} />
            {/* Sunlit highlights */}
            <ellipse cx="82" cy="40" rx="16" ry="7" fill="#86EFAC" opacity="0.5" />
            <ellipse cx="128" cy="58" rx="12" ry="5" fill="#86EFAC" opacity="0.45" />

            {/* Smiling Kawaii Durians Hanging from Branches */}
            {renderDurianFruit(54, 114, 0.84, '0s')}
            {renderDurianFruit(144, 112, 0.9, '0.6s')}
            {renderDurianFruit(100, 96, 0.72, '1.1s')}
          </g>

          {/* Cute Little Buzzing Bee near Canopy */}
          <g className="animate-lobby-bee" transform="translate(178, 72)">
            <ellipse cx="-2" cy="-5" rx="4.5" ry="3" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
            <ellipse cx="4" cy="-5" rx="4.5" ry="3" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
            <ellipse cx="1" cy="0" rx="6.5" ry="4.5" fill="#FACC15" stroke="#78350F" strokeWidth="1.2" />
            <line x1="-1" y1="-4" x2="-1" y2="4" stroke="#78350F" strokeWidth="1.6" />
            <line x1="3" y1="-4" x2="3" y2="4" stroke="#78350F" strokeWidth="1.6" />
            <circle cx="-3" cy="-0.5" r="0.9" fill="#1F2937" />
          </g>

          {/* Role-Specific Cute Chibi Character & Activity */}
          {renderRoleScene()}
        </svg>
      </div>

      <div className="space-y-0.5 px-1">
        <div className="font-display text-base font-extrabold text-[#166534]">
          {copy.title}
        </div>
        <p className="text-xs font-semibold text-[#4B5E44]">
          {copy.caption}
        </p>
      </div>
    </div>
  );
};
