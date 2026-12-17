interface WindowProcessStageProps {
  /** Continuous progress from 0 (Measure) to 3 (Fit) */
  progress: number;
  widthLabel: string;
  heightLabel: string;
  ariaLabel: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function smooth(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Pure SVG 4-stage elevation illustrating how a two-track sliding window is built:
 * 0 = नाप (Measure): dimension lines around an empty wall opening
 * 1 = कटिंग (Cut): aluminium sections slide in as separate cut lengths
 * 2 = जोड़ाई (Assemble): sections meet at mitred corners; rollers & lock appear
 * 3 = फिटिंग (Fit): glass slides into tracks, frame seats into the wall, field shows through
 */
export function WindowProcessStage({
  progress,
  widthLabel,
  heightLabel,
  ariaLabel,
}: WindowProcessStageProps) {
  const p = clamp(progress, 0, 3);

  // Stage transition factors
  const measureOpacity = 1 - smooth((p - 0.55) / 0.55);
  const cutAppear = smooth((p - 0.2) / 0.65);
  const assembleFactor = smooth((p - 1.05) / 0.85); // 0 = exploded cut lengths, 1 = joined frame
  const hardwareOpacity = smooth((p - 1.55) / 0.45);
  const glassSlide = smooth((p - 2.05) / 0.7); // 0 = lifted above, 1 = seated inside shutters
  const fieldOpacity = smooth((p - 2.35) / 0.6);
  const fitShutterNudge = smooth((p - 2.65) / 0.35) * -58;
  const frameSeatScale = 1.03 - smooth((p - 2.1) / 0.7) * 0.03;

  // Exploded offsets (0 at assembleFactor=1)
  const explode = (1 - assembleFactor) * cutAppear;
  const outerTopY = -54 * explode - (1 - cutAppear) * 140;
  const outerBottomY = 50 * explode + (1 - cutAppear) * 140;
  const outerLeftX = -76 * explode - (1 - cutAppear) * 180;
  const outerRightX = 76 * explode + (1 - cutAppear) * 180;

  const shutterLeftX = -32 * explode - (1 - cutAppear) * 120;
  const shutterRightX = 32 * explode + (1 - cutAppear) * 120 + fitShutterNudge;
  const shutterY = -20 * explode;

  const glassOffsetY = -(1 - glassSlide) * 170;
  const glassOpacity = smooth((p - 1.95) / 0.35);

  return (
    <svg
      viewBox="0 0 600 400"
      role="img"
      aria-label={ariaLabel}
      className="block h-auto w-full rounded-md border border-frame/20 bg-[#F3F5F1]"
    >
      {/* Subtle architectural drafting grid */}
      <g stroke="#17191A" strokeOpacity="0.06" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((x) => (
          <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="400" />
        ))}
        {[50, 100, 150, 200, 250, 300, 350].map((y) => (
          <line key={`hy-${y}`} x1="0" y1={y} x2="600" y2={y} />
        ))}
      </g>

      {/* Wall opening surround */}
      <rect x="78" y="64" width="444" height="272" fill="#E3E6DF" stroke="#17191A" strokeOpacity="0.22" strokeWidth="1.2" />
      {/* Masonry wall recess */}
      <rect x="116" y="96" width="368" height="208" fill="#D5DAD1" stroke="#17191A" strokeWidth="1.8" strokeDasharray={p > 2.2 ? 'none' : '6 4'} />
      {/* Crossed plaster reveal lines inside empty opening */}
      <g stroke="#17191A" strokeOpacity={0.14 * (1 - fieldOpacity)} strokeWidth="1">
        <line x1="116" y1="96" x2="128" y2="108" />
        <line x1="484" y1="96" x2="472" y2="108" />
        <line x1="116" y1="304" x2="128" y2="292" />
        <line x1="484" y1="304" x2="472" y2="292" />
        <rect x="128" y="108" width="344" height="184" fill="#EAECE7" strokeOpacity="0.25" />
      </g>

      {/* === STAGE 4: Green paddy field revealed inside opening === */}
      <g opacity={fieldOpacity}>
        <rect x="128" y="108" width="344" height="96" fill="#C9DDE4" />
        <path
          d="M128 192 C170 176 210 184 252 174 C296 164 338 182 384 176 C422 170 452 178 472 174 L472 208 L128 208 Z"
          fill="#6E9158"
        />
        <rect x="128" y="204" width="344" height="88" fill="#5E8C3A" />
        <polygon points="128,236 472,226 472,258 128,266" fill="#72A149" />
        <polygon points="128,266 472,258 472,292 128,292" fill="#4B752C" />
        <polygon points="274,204 282,204 242,292 232,292" fill="#92A56A" fillOpacity="0.8" />
      </g>

      {/* === STAGE 1: Architectural dimension lines (labels only, no invented measurements) === */}
      <g opacity={measureOpacity} stroke="#B21B16" fill="#B21B16" strokeWidth="1.4">
        {/* Top width line */}
        <line x1="116" y1="42" x2="116" y2="90" strokeOpacity="0.55" strokeDasharray="3 3" />
        <line x1="484" y1="42" x2="484" y2="90" strokeOpacity="0.55" strokeDasharray="3 3" />
        <line x1="122" y1="52" x2="478" y2="52" />
        <polygon points="116,52 126,47 126,57" stroke="none" />
        <polygon points="484,52 474,47 474,57" stroke="none" />
        <rect x="252" y="38" width="96" height="26" fill="#F3F5F1" stroke="none" />
        <text
          x="300"
          y="56"
          textAnchor="middle"
          stroke="none"
          fontSize="14"
          fontWeight="400"
          className="font-hand"
          fill="#17191A"
        >
          {widthLabel}
        </text>

        {/* Right height line */}
        <line x1="490" y1="96" x2="546" y2="96" strokeOpacity="0.55" strokeDasharray="3 3" />
        <line x1="490" y1="304" x2="546" y2="304" strokeOpacity="0.55" strokeDasharray="3 3" />
        <line x1="534" y1="102" x2="534" y2="298" />
        <polygon points="534,96 529,106 539,106" stroke="none" />
        <polygon points="534,304 529,294 539,294" stroke="none" />
        <rect x="502" y="186" width="66" height="28" fill="#F3F5F1" stroke="none" />
        <text
          x="535"
          y="205"
          textAnchor="middle"
          stroke="none"
          fontSize="14"
          fontWeight="400"
          className="font-hand"
          fill="#17191A"
        >
          {heightLabel}
        </text>

        {/* Plumb & square centre check */}
        <g stroke="#17191A" strokeOpacity="0.28" strokeDasharray="4 4" strokeWidth="1">
          <line x1="116" y1="200" x2="484" y2="200" />
          <line x1="300" y1="96" x2="300" y2="304" />
        </g>
        <rect x="116" y="96" width="18" height="18" fill="none" stroke="#B21B16" strokeWidth="1.2" />
        <rect x="466" y="286" width="18" height="18" fill="none" stroke="#B21B16" strokeWidth="1.2" />
      </g>

      {/* === STAGES 2, 3, 4: Aluminium extrusion assembly === */}
      <g
        opacity={cutAppear}
        transform={`translate(300 200) scale(${frameSeatScale}) translate(-300 -200)`}
      >
        {/* Outer head extrusion */}
        <g transform={`translate(0, ${outerTopY})`}>
          <polygon points="116,96 484,96 470,110 130,110" fill="#17191A" />
          <line x1="118" y1="98" x2="482" y2="98" stroke="#C9CED0" strokeOpacity="0.5" strokeWidth="1" />
          <line x1="130" y1="109" x2="470" y2="109" stroke="#C9CED0" strokeOpacity="0.35" strokeWidth="1" />
        </g>

        {/* Outer sill (two-track extrusion) */}
        <g transform={`translate(0, ${outerBottomY})`}>
          <polygon points="130,290 470,290 484,304 116,304" fill="#17191A" />
          <line x1="130" y1="294" x2="470" y2="294" stroke="#C9CED0" strokeWidth="1.5" />
          <line x1="126" y1="298" x2="474" y2="298" stroke="#8E9699" strokeWidth="1.5" />
        </g>

        {/* Outer left jamb (with brown anodised workshop tone hint fading to finished black) */}
        <g transform={`translate(${outerLeftX}, 0)`}>
          <polygon points="116,96 130,110 130,290 116,304" fill="#17191A" />
          <line x1="118" y1="98" x2="118" y2="302" stroke="#C9CED0" strokeOpacity="0.5" strokeWidth="1" />
        </g>

        {/* Outer right jamb */}
        <g transform={`translate(${outerRightX}, 0)`}>
          <polygon points="484,96 470,110 470,290 484,304" fill="#17191A" />
          <line x1="482" y1="98" x2="482" y2="302" stroke="#C9CED0" strokeOpacity="0.5" strokeWidth="1" />
        </g>

        {/* Left shutter */}
        <g transform={`translate(${shutterLeftX}, ${shutterY})`}>
          {/* Glass sliding into left shutter */}
          <g opacity={glassOpacity} transform={`translate(0, ${glassOffsetY})`}>
            <rect x="146" y="126" width="144" height="148" fill="#DCEAE2" fillOpacity="0.58" stroke="#17191A" strokeWidth="1.2" />
            <polygon points="158,264 214,134 234,134 178,264" fill="#FFFFFF" fillOpacity="0.55" />
          </g>
          {/* Shutter perimeter */}
          <rect x="132" y="112" width="172" height="14" fill="#4A332B" />
          <rect x="132" y="274" width="172" height="14" fill="#4A332B" />
          <rect x="132" y="112" width="14" height="176" fill="#4A332B" />
          <rect x="290" y="112" width="14" height="176" fill="#4A332B" />
          {/* Black powder-coat layer settling in */}
          <g opacity={assembleFactor}>
            <rect x="132" y="112" width="172" height="14" fill="#17191A" />
            <rect x="132" y="274" width="172" height="14" fill="#17191A" />
            <rect x="132" y="112" width="14" height="176" fill="#17191A" />
            <rect x="290" y="112" width="14" height="176" fill="#17191A" />
          </g>
          {/* Gasket */}
          <rect x="145" y="125" width="146" height="150" fill="none" stroke="#000000" strokeWidth="2.5" opacity={hardwareOpacity} />
          <rect x="133" y="113" width="170" height="174" fill="none" stroke="#C9CED0" strokeOpacity="0.35" strokeWidth="0.9" />
        </g>

        {/* Right shutter */}
        <g transform={`translate(${shutterRightX}, ${shutterY})`}>
          {/* Glass sliding into right shutter */}
          <g opacity={glassOpacity} transform={`translate(0, ${glassOffsetY * 0.85})`}>
            <rect x="310" y="126" width="144" height="148" fill="#E4F0E9" fillOpacity="0.62" stroke="#17191A" strokeWidth="1.2" />
            <polygon points="324,264 382,134 402,134 344,264" fill="#FFFFFF" fillOpacity="0.6" />
          </g>
          {/* Shutter perimeter */}
          <rect x="296" y="112" width="172" height="14" fill="#4A332B" />
          <rect x="296" y="274" width="172" height="14" fill="#4A332B" />
          <rect x="296" y="112" width="14" height="176" fill="#4A332B" />
          <rect x="454" y="112" width="14" height="176" fill="#4A332B" />
          <g opacity={assembleFactor}>
            <rect x="296" y="112" width="172" height="14" fill="#1F2224" />
            <rect x="296" y="274" width="172" height="14" fill="#1F2224" />
            <rect x="296" y="112" width="14" height="176" fill="#1F2224" />
            <rect x="454" y="112" width="14" height="176" fill="#1F2224" />
          </g>
          {/* Gasket */}
          <rect x="309" y="125" width="146" height="150" fill="none" stroke="#000000" strokeWidth="2.5" opacity={hardwareOpacity} />
          <rect x="297" y="113" width="170" height="174" fill="none" stroke="#C9CED0" strokeOpacity="0.4" strokeWidth="0.9" />

          {/* Rollers, interlock spline, and latch lock */}
          <g opacity={hardwareOpacity}>
            <line x1="303" y1="114" x2="303" y2="286" stroke="#C9CED0" strokeWidth="1.2" />
            <circle cx="322" cy="291" r="4" fill="#C9CED0" stroke="#17191A" strokeWidth="1.2" />
            <circle cx="442" cy="291" r="4" fill="#C9CED0" stroke="#17191A" strokeWidth="1.2" />
            <rect x="457" y="178" width="8" height="44" fill="#C9CED0" stroke="#17191A" strokeWidth="1" />
            <rect x="459.5" y="188" width="3" height="24" fill="#17191A" />
            <rect x="460" y="191" width="2" height="7" fill="#D3221C" />
          </g>
        </g>

        {/* Corner assembly cleats flash in stage 3 */}
        <g opacity={hardwareOpacity * (1 - fieldOpacity * 0.7)} stroke="#D3221C" strokeWidth="1.8" fill="none">
          <polyline points="116,120 116,96 140,96" />
          <polyline points="460,96 484,96 484,120" />
          <polyline points="116,280 116,304 140,304" />
          <polyline points="460,304 484,304 484,280" />
        </g>
      </g>
    </svg>
  );
}
