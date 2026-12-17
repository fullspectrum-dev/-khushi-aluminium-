interface LiveProportionDrawingProps {
  kind: 'window' | 'door';
  widthInches: number | null;
  heightInches: number | null;
  widthText: string;
  heightText: string;
  shutters: 2 | 3;
  caption: string;
  note: string;
}

/**
 * Live proportional SVG elevation shown inside the Size Enquiry tool
 * for aluminium windows (2 or 3 shutters) and aluminium doors.
 * Dimension lines appear strictly when a measurement is entered.
 */
export function LiveProportionDrawing({
  kind,
  widthInches,
  heightInches,
  widthText,
  heightText,
  shutters,
  caption,
  note,
}: LiveProportionDrawingProps) {
  const hasRealWidth = widthInches !== null && widthInches > 0;
  const hasRealHeight = heightInches !== null && heightInches > 0;

  const defaultRatio = kind === 'door' ? 36 / 84 : shutters === 3 ? 72 / 48 : 60 / 48;
  const rawRatio = hasRealWidth && hasRealHeight ? widthInches / heightInches : defaultRatio;
  const ratio = Math.max(0.36, Math.min(2.4, rawRatio));

  const maxW = 228;
  const maxH = 186;
  let drawW = maxW;
  let drawH = drawW / ratio;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * ratio;
  }

  const x0 = (330 - drawW) / 2 + 12;
  const y0 = 56 + (maxH - drawH) / 2;
  const frameT = 9;
  const innerX = x0 + frameT;
  const innerY = y0 + frameT;
  const innerW = Math.max(24, drawW - frameT * 2);
  const innerH = Math.max(24, drawH - frameT * 2);

  return (
    <figure className="m-0 flex flex-col border border-frame/20 bg-[#F4F5F2] p-4">
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-frame/15 pb-2">
        <span className="text-sm font-medium text-ink">{caption}</span>
        {kind === 'window' ? (
          <span className="text-xs tabular-nums text-ink-soft">{shutters}T</span>
        ) : null}
      </div>

      <svg
        viewBox="0 0 440 280"
        role="img"
        aria-label={`${caption}${widthText && heightText ? `: ${widthText} x ${heightText}` : ''}`}
        className="mx-auto block h-auto w-full max-w-[440px]"
      >
        {/* Subtle drafting grid */}
        <g stroke="#17191A" strokeOpacity="0.06" strokeWidth="1">
          {[38, 95, 152, 190, 228, 285, 342].map((gx) => (
            <line key={gx} x1={gx} y1="0" x2={gx} y2="280" />
          ))}
          {[40, 100, 160, 220].map((gy) => (
            <line key={gy} x1="0" y1={gy} x2="380" y2={gy} />
          ))}
        </g>

        {/* Outer frame */}
        <rect x={x0} y={y0} width={drawW} height={drawH} fill="#17191A" />
        <rect
          x={x0 + 1}
          y={y0 + 1}
          width={drawW - 2}
          height={drawH - 2}
          fill="none"
          stroke="#C9CED0"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />

        {/* Mitre cuts */}
        <g stroke="#C9CED0" strokeOpacity="0.6" strokeWidth="0.9">
          <line x1={x0} y1={y0} x2={innerX} y2={innerY} />
          <line x1={x0 + drawW} y1={y0} x2={innerX + innerW} y2={innerY} />
          <line x1={x0} y1={y0 + drawH} x2={innerX} y2={innerY + innerH} />
          <line x1={x0 + drawW} y1={y0 + drawH} x2={innerX + innerW} y2={innerY + innerH} />
        </g>

        {kind === 'window' ? (
          <g>
            {/* Inner track recess */}
            <rect x={innerX} y={innerY} width={innerW} height={innerH} fill="#E0EAE2" />
            {/* Shutters */}
            {Array.from({ length: shutters }).map((_, i) => {
              const overlap = 4;
              const sW = (innerW + overlap * (shutters - 1)) / shutters;
              const sX = innerX + i * (sW - overlap);
              const stile = Math.min(7, sW * 0.14);
              const isLast = i === shutters - 1;
              return (
                <g key={i}>
                  <rect
                    x={sX}
                    y={innerY + 1}
                    width={sW}
                    height={innerH - 4}
                    fill={i % 2 === 0 ? '#17191A' : '#23272A'}
                  />
                  <rect
                    x={sX + stile}
                    y={innerY + stile}
                    width={Math.max(8, sW - stile * 2)}
                    height={Math.max(8, innerH - stile * 2 - 2)}
                    fill={i % 2 === 0 ? '#E6EFE8' : '#D9E6DC'}
                    stroke="#0A0B0C"
                    strokeWidth="1.2"
                  />
                  {/* Diagonal glass sheen */}
                  <line
                    x1={sX + stile + 4}
                    y1={innerY + innerH - stile - 8}
                    x2={sX + sW - stile - 4}
                    y2={innerY + stile + 6}
                    stroke="#FFFFFF"
                    strokeOpacity="0.65"
                    strokeWidth="3"
                  />
                  {/* Slide indicator arrow on outer shutters */}
                  {isLast || i === 0 ? (
                    <g stroke="#17191A" strokeOpacity="0.5" strokeWidth="1.2" fill="none">
                      <line
                        x1={sX + sW * 0.36}
                        y1={innerY + innerH * 0.5}
                        x2={sX + sW * 0.64}
                        y2={innerY + innerH * 0.5}
                      />
                      {isLast ? (
                        <polyline
                          points={`${sX + sW * 0.44},${innerY + innerH * 0.5 - 4} ${sX + sW * 0.36},${innerY + innerH * 0.5} ${sX + sW * 0.44},${innerY + innerH * 0.5 + 4}`}
                        />
                      ) : (
                        <polyline
                          points={`${sX + sW * 0.56},${innerY + innerH * 0.5 - 4} ${sX + sW * 0.64},${innerY + innerH * 0.5} ${sX + sW * 0.56},${innerY + innerH * 0.5 + 4}`}
                        />
                      )}
                    </g>
                  ) : null}
                  {/* Handle on rightmost shutter */}
                  {isLast ? (
                    <rect
                      x={sX + sW - 5}
                      y={innerY + innerH * 0.5 - 12}
                      width="3.5"
                      height="24"
                      fill="#C9CED0"
                    />
                  ) : null}
                </g>
              );
            })}
            {/* Bottom tracks */}
            <rect x={innerX} y={innerY + innerH - 3.5} width={innerW} height="3.5" fill="#17191A" />
            <line
              x1={innerX}
              y1={innerY + innerH - 1.5}
              x2={innerX + innerW}
              y2={innerY + innerH - 1.5}
              stroke="#C9CED0"
              strokeWidth="1"
            />
          </g>
        ) : (
          <g>
            {/* Door leaf */}
            <rect x={innerX} y={innerY} width={innerW} height={innerH} fill="#4A332B" />
            {/* Upper glass bay */}
            <rect
              x={innerX + 8}
              y={innerY + 8}
              width={Math.max(12, innerW - 16)}
              height={Math.max(16, innerH * 0.52)}
              fill="#E4ECE6"
              stroke="#17191A"
              strokeWidth="1.4"
            />
            {/* Mid rail */}
            <rect
              x={innerX}
              y={innerY + 8 + innerH * 0.52}
              width={innerW}
              height="9"
              fill="#35231D"
            />
            {/* Lower solid panel */}
            <rect
              x={innerX + 8}
              y={innerY + 20 + innerH * 0.52}
              width={Math.max(12, innerW - 16)}
              height={Math.max(12, innerH * 0.48 - 28)}
              fill="#5D4238"
              stroke="#17191A"
              strokeWidth="1.2"
            />
            {/* Hinges */}
            {[0.16, 0.5, 0.84].map((frac) => (
              <rect
                key={frac}
                x={innerX - 3}
                y={innerY + innerH * frac - 6}
                width="4"
                height="12"
                fill="#C9CED0"
              />
            ))}
            {/* Handle */}
            <rect
              x={innerX + innerW - 10}
              y={innerY + innerH * 0.54}
              width="5"
              height="18"
              fill="#C9CED0"
            />
            <rect
              x={innerX + innerW - 18}
              y={innerY + innerH * 0.54 + 5}
              width="12"
              height="3.5"
              fill="#17191A"
            />
            {/* Swing dashed lines */}
            <path
              d={`M${innerX} ${innerY} L${innerX + innerW} ${innerY + innerH * 0.54} L${innerX} ${innerY + innerH}`}
              stroke="#17191A"
              strokeOpacity="0.38"
              strokeDasharray="4 4"
              strokeWidth="1"
              fill="none"
            />
          </g>
        )}

        {/* Dimension line - Width (only rendered when a real width is entered) */}
        {hasRealWidth && widthText ? (
          <g stroke="#B21B16" fill="#B21B16" strokeWidth="1.3">
            <line x1={x0} y1={y0 - 28} x2={x0} y2={y0 - 4} strokeOpacity="0.55" strokeDasharray="3 2" />
            <line x1={x0 + drawW} y1={y0 - 28} x2={x0 + drawW} y2={y0 - 4} strokeOpacity="0.55" strokeDasharray="3 2" />
            <line x1={x0 + 5} y1={y0 - 18} x2={x0 + drawW - 5} y2={y0 - 18} />
            <polygon points={`${x0},${y0 - 18} ${x0 + 8},${y0 - 22} ${x0 + 8},${y0 - 14}`} stroke="none" />
            <polygon points={`${x0 + drawW},${y0 - 18} ${x0 + drawW - 8},${y0 - 22} ${x0 + drawW - 8},${y0 - 14}`} stroke="none" />
            <text
              x={x0 + drawW / 2}
              y={y0 - 25}
              textAnchor="middle"
              stroke="none"
              fill="#17191A"
              fontSize="12"
              fontWeight="400"
              className="font-hand"
            >
              {widthText}
            </text>
          </g>
        ) : null}

        {/* Dimension line - Height (only rendered when a real height is entered) */}
        {hasRealHeight && heightText ? (
          <g stroke="#B21B16" fill="#B21B16" strokeWidth="1.3">
            <line x1={x0 + drawW + 4} y1={y0} x2={x0 + drawW + 28} y2={y0} strokeOpacity="0.55" strokeDasharray="3 2" />
            <line x1={x0 + drawW + 4} y1={y0 + drawH} x2={x0 + drawW + 28} y2={y0 + drawH} strokeOpacity="0.55" strokeDasharray="3 2" />
            <line x1={x0 + drawW + 18} y1={y0 + 5} x2={x0 + drawW + 18} y2={y0 + drawH - 5} />
            <polygon points={`${x0 + drawW + 18},${y0} ${x0 + drawW + 14},${y0 + 8} ${x0 + drawW + 22},${y0 + 8}`} stroke="none" />
            <polygon points={`${x0 + drawW + 18},${y0 + drawH} ${x0 + drawW + 14},${y0 + drawH - 8} ${x0 + drawW + 22},${y0 + drawH - 8}`} stroke="none" />
            <text
              x={x0 + drawW + 26}
              y={y0 + drawH / 2 + 4}
              textAnchor="start"
              stroke="none"
              fill="#17191A"
              fontSize="11.5"
              fontWeight="400"
              className="font-hand"
            >
              {heightText}
            </text>
          </g>
        ) : null}
      </svg>

      <figcaption className="mt-2 border-t border-frame/15 pt-2 text-xs text-ink-soft">
        {note}
      </figcaption>
    </figure>
  );
}
