import type { ServiceSlug } from '../../content/business.ts';

interface ServiceDrawingProps {
  slug: ServiceSlug;
  label: string;
  className?: string;
}

/**
 * Fabricator-grade architectural line drawings for all six services.
 * Always presented as drawings - never as completed-work photographs.
 */
export function ServiceDrawing({ slug, label, className = 'h-full w-full' }: ServiceDrawingProps) {
  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={className}
    >
      <rect width="420" height="300" fill="#F4F5F2" />
      {/* Subtle architectural grid */}
      <g stroke="#17191A" strokeOpacity="0.06" strokeWidth="1">
        <line x1="70" y1="0" x2="70" y2="300" />
        <line x1="140" y1="0" x2="140" y2="300" />
        <line x1="210" y1="0" x2="210" y2="300" />
        <line x1="280" y1="0" x2="280" y2="300" />
        <line x1="350" y1="0" x2="350" y2="300" />
        <line x1="0" y1="60" x2="420" y2="60" />
        <line x1="0" y1="120" x2="420" y2="120" />
        <line x1="0" y1="180" x2="420" y2="180" />
        <line x1="0" y1="240" x2="420" y2="240" />
      </g>

      {slug === 'aluminium-windows' && (
        <g>
          {/* Wall sill */}
          <rect x="46" y="232" width="328" height="10" fill="#D8DDD6" stroke="#17191A" strokeWidth="1.5" />
          {/* Outer powder-coated black frame */}
          <rect x="64" y="54" width="292" height="178" fill="#17191A" />
          <rect x="66" y="56" width="288" height="174" stroke="#C9CED0" strokeOpacity="0.35" strokeWidth="1" />
          {/* Mitred corner cuts */}
          <g stroke="#C9CED0" strokeOpacity="0.55" strokeWidth="1">
            <line x1="64" y1="54" x2="76" y2="66" />
            <line x1="356" y1="54" x2="344" y2="66" />
            <line x1="64" y1="232" x2="76" y2="220" />
            <line x1="356" y1="232" x2="344" y2="220" />
          </g>
          {/* Inner opening */}
          <rect x="76" y="66" width="268" height="154" fill="#DCE6D7" />
          {/* Double track rails at bottom */}
          <rect x="76" y="213" width="268" height="7" fill="#2A2D2F" />
          <line x1="76" y1="216" x2="344" y2="216" stroke="#C9CED0" strokeWidth="1" />
          <line x1="76" y1="218.5" x2="344" y2="218.5" stroke="#8E9699" strokeWidth="1" />

          {/* Left shutter */}
          <rect x="79" y="70" width="136" height="143" fill="#17191A" />
          <rect x="89" y="80" width="116" height="123" fill="#E7EFE4" stroke="#0C0D0E" strokeWidth="2" />
          <line x1="104" y1="190" x2="176" y2="92" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.6" />
          <line x1="122" y1="190" x2="188" y2="100" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.5" />

          {/* Right shutter (slightly open on inner track) */}
          <rect x="192" y="70" width="136" height="143" fill="#222527" stroke="#C9CED0" strokeOpacity="0.35" strokeWidth="0.8" />
          <rect x="202" y="80" width="116" height="123" fill="#D5E2D0" stroke="#0C0D0E" strokeWidth="2" />
          <line x1="218" y1="188" x2="292" y2="90" stroke="#FFFFFF" strokeWidth="5" strokeOpacity="0.55" />
          {/* Centre interlock */}
          <rect x="192" y="70" width="12" height="143" fill="#17191A" />
          <line x1="198" y1="72" x2="198" y2="211" stroke="#C9CED0" strokeOpacity="0.4" strokeWidth="1" />
          {/* Handle / latch */}
          <rect x="319" y="128" width="5" height="28" fill="#C9CED0" />
          <rect x="320.5" y="135" width="2" height="14" fill="#17191A" />
          {/* Direction arrow */}
          <line x1="274" y1="142" x2="246" y2="142" stroke="#17191A" strokeWidth="1.5" />
          <polyline points="253 137 246 142 253 147" stroke="#17191A" strokeWidth="1.5" />
        </g>
      )}

      {slug === 'aluminium-doors' && (
        <g>
          {/* Floor datum */}
          <line x1="80" y1="264" x2="340" y2="264" stroke="#17191A" strokeWidth="2" />
          {/* Outer frame */}
          <rect x="148" y="34" width="124" height="230" fill="#17191A" />
          <rect x="150" y="36" width="120" height="226" stroke="#C9CED0" strokeOpacity="0.35" strokeWidth="1" />
          {/* Door leaf */}
          <rect x="158" y="44" width="104" height="218" fill="#4A332B" />
          <rect x="160" y="46" width="100" height="214" stroke="#C9CED0" strokeOpacity="0.28" strokeWidth="0.9" />
          {/* Upper glass panel */}
          <rect x="170" y="58" width="80" height="106" fill="#E3EAE5" stroke="#17191A" strokeWidth="2" />
          <line x1="184" y1="150" x2="238" y2="72" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.6" />
          {/* Mid lock rail */}
          <rect x="158" y="166" width="104" height="12" fill="#3A2721" />
          {/* Lower solid panel */}
          <rect x="170" y="182" width="80" height="68" fill="#5D4238" stroke="#17191A" strokeWidth="1.5" />
          <line x1="170" y1="216" x2="250" y2="216" stroke="#3A2721" strokeWidth="1.2" />
          {/* Hinges */}
          <rect x="154" y="64" width="5" height="16" fill="#C9CED0" />
          <rect x="154" y="144" width="5" height="16" fill="#C9CED0" />
          <rect x="154" y="224" width="5" height="16" fill="#C9CED0" />
          {/* Lever handle & lock */}
          <rect x="249" y="156" width="6" height="24" fill="#C9CED0" />
          <rect x="239" y="163" width="14" height="4" fill="#17191A" />
          {/* Architectural swing dashed lines */}
          <path d="M160 46L260 155L160 260" stroke="#17191A" strokeOpacity="0.4" strokeDasharray="4 4" strokeWidth="1.1" />
        </g>
      )}

      {slug === 'partitions' && (
        <g>
          {/* Ceiling channel & floor track */}
          <rect x="38" y="42" width="344" height="10" fill="#17191A" />
          <rect x="38" y="248" width="344" height="10" fill="#17191A" />
          {/* Vertical mullions */}
          <rect x="38" y="42" width="10" height="216" fill="#17191A" />
          <rect x="132" y="42" width="8" height="216" fill="#17191A" />
          <rect x="228" y="42" width="8" height="216" fill="#17191A" />
          <rect x="306" y="42" width="8" height="216" fill="#17191A" />
          <rect x="372" y="42" width="10" height="216" fill="#17191A" />
          {/* Horizontal mid-rail & transom */}
          <rect x="48" y="176" width="180" height="8" fill="#17191A" />
          <rect x="236" y="92" width="70" height="7" fill="#17191A" />
          <rect x="314" y="176" width="58" height="8" fill="#17191A" />

          {/* Glass bays */}
          <rect x="48" y="52" width="84" height="124" fill="#E3EAE5" />
          <rect x="140" y="52" width="88" height="124" fill="#E3EAE5" />
          <rect x="236" y="52" width="70" height="40" fill="#E3EAE5" />
          <rect x="314" y="52" width="58" height="124" fill="#E3EAE5" />

          {/* Lower solid panels */}
          <rect x="48" y="184" width="84" height="64" fill="#C9CED0" />
          <rect x="140" y="184" width="88" height="64" fill="#C9CED0" />
          <rect x="314" y="184" width="58" height="64" fill="#C9CED0" />

          {/* Door inside partition */}
          <rect x="239" y="102" width="64" height="145" fill="#4A332B" stroke="#17191A" strokeWidth="1.5" />
          <rect x="247" y="110" width="48" height="68" fill="#E3EAE5" stroke="#17191A" strokeWidth="1.2" />
          <rect x="247" y="184" width="48" height="55" fill="#5D4238" />
          <rect x="294" y="168" width="5" height="20" fill="#C9CED0" />
          {/* Subtle glass reflections */}
          <line x1="62" y1="162" x2="116" y2="70" stroke="#FFFFFF" strokeWidth="5" strokeOpacity="0.65" />
          <line x1="158" y1="162" x2="212" y2="70" stroke="#FFFFFF" strokeWidth="5" strokeOpacity="0.65" />
          <line x1="326" y1="158" x2="362" y2="88" stroke="#FFFFFF" strokeWidth="4" strokeOpacity="0.65" />
        </g>
      )}

      {slug === 'steel-railing' && (
        <g>
          {/* Concrete parapet / slab */}
          <rect x="34" y="222" width="352" height="26" fill="#D5DAD3" stroke="#17191A" strokeWidth="1.8" />
          <line x1="34" y1="230" x2="386" y2="230" stroke="#17191A" strokeOpacity="0.25" strokeWidth="1" />
          {/* Top steel handrail */}
          <rect x="44" y="96" width="332" height="11" fill="#A9B1B5" stroke="#17191A" strokeWidth="1.8" />
          <line x1="46" y1="100" x2="374" y2="100" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.85" />
          {/* Four horizontal rods */}
          <rect x="64" y="128" width="292" height="4" fill="#B8C0C4" stroke="#17191A" strokeWidth="1" />
          <rect x="64" y="152" width="292" height="4" fill="#B8C0C4" stroke="#17191A" strokeWidth="1" />
          <rect x="64" y="176" width="292" height="4" fill="#B8C0C4" stroke="#17191A" strokeWidth="1" />
          <rect x="64" y="200" width="292" height="4" fill="#B8C0C4" stroke="#17191A" strokeWidth="1" />
          {/* Vertical newel posts & base plates */}
          {[62, 134, 206, 278, 350].map((x) => (
            <g key={x}>
              <rect x={x} y="107" width="8" height="110" fill="#C9CED0" stroke="#17191A" strokeWidth="1.6" />
              <line x1={x + 2.5} y1="108" x2={x + 2.5} y2="216" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.85" />
              <rect x={x - 5} y="216" width="18" height="6" fill="#17191A" />
              <circle cx={x + 4} cy="130" r="2.2" fill="#17191A" />
              <circle cx={x + 4} cy="154" r="2.2" fill="#17191A" />
              <circle cx={x + 4} cy="178" r="2.2" fill="#17191A" />
              <circle cx={x + 4} cy="202" r="2.2" fill="#17191A" />
            </g>
          ))}
        </g>
      )}

      {slug === 'glass-work' && (
        <g>
          {/* Back sheet */}
          <rect x="82" y="54" width="174" height="186" fill="#D5E2DA" stroke="#17191A" strokeWidth="1.8" />
          <rect x="86" y="58" width="166" height="178" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.2" />
          <line x1="104" y1="220" x2="218" y2="78" stroke="#FFFFFF" strokeWidth="10" strokeOpacity="0.65" />
          {/* Front overlapping bevelled sheet */}
          <rect x="166" y="74" width="172" height="172" fill="#E6EFEA" fillOpacity="0.9" stroke="#17191A" strokeWidth="2" />
          <rect x="172" y="80" width="160" height="160" stroke="#5E8C3A" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="188" y1="224" x2="310" y2="96" stroke="#FFFFFF" strokeWidth="9" strokeOpacity="0.78" />
          <line x1="214" y1="224" x2="320" y2="112" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.7" />
          {/* Polished edge cut detail */}
          <rect x="161" y="69" width="14" height="14" fill="#17191A" />
          <rect x="329" y="237" width="14" height="14" fill="#17191A" />
          {/* Diagonal edge-cut gauge line */}
          <line x1="166" y1="74" x2="172" y2="80" stroke="#17191A" strokeWidth="1.2" />
          <line x1="338" y1="74" x2="332" y2="80" stroke="#17191A" strokeWidth="1.2" />
          <line x1="166" y1="246" x2="172" y2="240" stroke="#17191A" strokeWidth="1.2" />
          <line x1="338" y1="246" x2="332" y2="240" stroke="#17191A" strokeWidth="1.2" />
        </g>
      )}

      {slug === 'photo-framing' && (
        <g>
          {/* Outer shadow offset */}
          <rect x="112" y="42" width="206" height="224" fill="#17191A" fillOpacity="0.12" />
          {/* Outer black frame moulding */}
          <rect x="106" y="36" width="206" height="224" fill="#17191A" />
          {/* Inner bronze fillet */}
          <rect x="122" y="52" width="174" height="192" fill="#4A332B" />
          {/* Mitred corner joins */}
          <g stroke="#C9CED0" strokeOpacity="0.6" strokeWidth="1.2">
            <line x1="106" y1="36" x2="122" y2="52" />
            <line x1="312" y1="36" x2="296" y2="52" />
            <line x1="106" y1="260" x2="122" y2="244" />
            <line x1="312" y1="260" x2="296" y2="244" />
          </g>
          {/* Mount board */}
          <rect x="130" y="60" width="158" height="176" fill="#F8F8F6" stroke="#17191A" strokeWidth="1" />
          {/* Recessed bevel aperture */}
          <rect x="154" y="84" width="110" height="128" fill="#E3E6E0" stroke="#17191A" strokeWidth="1.6" />
          {/* Abstract landscape outline (plain print placeholder inside drawing) */}
          <path d="M154 186L190 150L218 174L238 158L264 186V212H154V186Z" fill="#5E8C3A" fillOpacity="0.35" />
          <circle cx="236" cy="118" r="10" fill="#4A332B" fillOpacity="0.25" />
          {/* Glass glaze diagonal */}
          <line x1="142" y1="216" x2="262" y2="78" stroke="#FFFFFF" strokeWidth="6" strokeOpacity="0.55" />
        </g>
      )}
    </svg>
  );
}
