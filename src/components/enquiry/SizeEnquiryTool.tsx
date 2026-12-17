import { useEffect, useId, useMemo, useState, type MouseEvent } from 'react';
import { BUSINESS, type Locale, type ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { getServiceDefinition, SERVICES } from '../../content/services.ts';
import {
  calculateAreaSqFt,
  formatAreaSqFt,
  formatCleanNumber,
  formatFeetFromInches,
} from '../../lib/measure.ts';
import { buildTelHref } from '../../lib/phone.ts';
import {
  buildWhatsappMessage,
  buildWhatsappUrl,
  defaultEnquiryValues,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryFormValues,
} from '../../lib/whatsapp.ts';
import { CheckIcon, CopyIcon, PhoneIcon, WhatsAppIcon } from '../ui/Icons.tsx';
import { LiveProportionDrawing } from '../window/LiveProportionDrawing.tsx';

interface SizeEnquiryToolProps {
  locale: Locale;
  initialService?: ServiceSlug;
  heading?: string;
}

export function SizeEnquiryTool({
  locale,
  initialService = 'aluminium-windows',
  heading,
}: SizeEnquiryToolProps) {
  const siteCopy = getCopy(locale);
  const copy = siteCopy.enquiry;
  const uid = useId();

  const [values, setValues] = useState<EnquiryFormValues>(() =>
    defaultEnquiryValues(initialService),
  );
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    setValues((prev) => {
      if (prev.service === initialService) return prev;
      const nextDef = getServiceDefinition(initialService);
      return {
        ...prev,
        service: initialService,
        unit: nextDef.measurementMode === 'inches-only' ? 'in' : prev.unit,
      };
    });
  }, [initialService]);

  const serviceDef = getServiceDefinition(values.service);
  const effectiveUnit = serviceDef.measurementMode === 'inches-only' ? 'in' : values.unit;

  const validation = useMemo(() => validateEnquiry(values, locale), [values, locale]);
  const message = useMemo(() => buildWhatsappMessage(values, locale), [values, locale]);
  const waUrl = useMemo(
    () => buildWhatsappUrl(values.contactId, message),
    [values.contactId, message],
  );

  const updateField = <K extends keyof EnquiryFormValues>(
    field: K,
    value: EnquiryFormValues[K],
  ) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'service') {
        const def = getServiceDefinition(value as ServiceSlug);
        if (def.measurementMode === 'inches-only') {
          next.unit = 'in';
        }
      }
      if (submittedOnce) {
        const recheck = validateEnquiry(next, locale);
        setErrors(recheck.errors);
      }
      return next;
    });
    setStatusMessage('');
  };

  const handleOpenWhatsapp = (event: MouseEvent<HTMLAnchorElement>) => {
    setSubmittedOnce(true);
    const result = validateEnquiry(values, locale);
    setErrors(result.errors);

    if (!result.valid) {
      event.preventDefault();
      setStatusMessage(copy.errors.fixSummary);
      return;
    }

    // Native <a target="_blank"> opens WhatsApp without window.open popup blocking
    setStatusMessage(copy.openedNotice);
  };

  const handleCopyMessage = async () => {
    setSubmittedOnce(true);
    const result = validateEnquiry(values, locale);
    setErrors(result.errors);
    if (!result.valid) {
      setStatusMessage(copy.errors.fixSummary);
      return;
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
        setCopyState('copied');
        window.setTimeout(() => setCopyState('idle'), 2800);
        return;
      }
    } catch {
      // Fall through to failed hint
    }
    setCopyState('failed');
  };

  const { metrics } = validation;
  const singleAreaSqFt =
    metrics.widthTotalInches !== null && metrics.heightTotalInches !== null
      ? calculateAreaSqFt(metrics.widthTotalInches, metrics.heightTotalInches)
      : 0;
  const totalAreaSqFt = singleAreaSqFt * metrics.quantity;

  const formatDimBadge = (feet: number, inches: number, total: number | null) => {
    if (total === null) return '';
    if (effectiveUnit === 'in') {
      return `${formatCleanNumber(inches)} ${copy.inchesShort}`;
    }
    return `${formatCleanNumber(feet)} ${copy.feetShort} ${formatCleanNumber(inches)} ${copy.inchesShort}`;
  };

  const widthText = formatDimBadge(metrics.widthFeetNum, metrics.widthInchesNum, metrics.widthTotalInches);
  const heightText = formatDimBadge(metrics.heightFeetNum, metrics.heightInchesNum, metrics.heightTotalInches);

  const selectedContact =
    BUSINESS.contacts.find((c) => c.id === values.contactId) ?? BUSINESS.contacts[0]!;

  return (
    <section
      id="enquiry-section"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-16 bg-wall-deep/75 py-14 sm:py-20 md:scroll-mt-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id={`${uid}-heading`}
            className="font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl"
          >
            {heading ?? copy.heading}
          </h2>
          <p className="mt-3 text-base text-ink-soft sm:text-lg">{copy.lead}</p>
        </div>

        <form
          onSubmit={(e) => e.preventDefault()}
          noValidate
          className="mt-8 border-2 border-frame bg-wall p-5 sm:p-8"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left / main inputs */}
            <div className="space-y-8 lg:col-span-7">
              {/* Step 1: Choose service */}
              <fieldset className="m-0 border-0 p-0">
                <legend className="font-display text-xl font-bold text-ink">
                  {copy.stepWork}
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SERVICES.map((svc) => {
                    const selected = values.service === svc.slug;
                    return (
                      <button
                        key={svc.slug}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateField('service', svc.slug)}
                        className={`min-h-12 rounded-md border px-3 py-2.5 text-left text-sm font-semibold transition-colors sm:text-base ${
                          selected
                            ? 'border-frame bg-frame text-white'
                            : 'border-frame/30 bg-surface shadow-card text-ink hover:border-frame hover:bg-wall-deep'
                        }`}
                      >
                        {siteCopy.services.items[svc.slug].name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Step 2: Measurements */}
              <div className="border-t border-frame/20 pt-6">
              <fieldset className="m-0 border-0 p-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <legend className="font-display text-xl font-bold text-ink">
                    {copy.stepSize}
                  </legend>

                  {serviceDef.measurementMode !== 'inches-only' && !values.unknownSize ? (
                    <div
                      role="group"
                      aria-label={copy.unitLabel}
                      className="inline-flex border border-frame/35 bg-surface shadow-card"
                    >
                      <button
                        type="button"
                        aria-pressed={effectiveUnit === 'ft-in'}
                        onClick={() => updateField('unit', 'ft-in')}
                        className={`min-h-10 px-3 text-xs font-semibold sm:text-sm ${
                          effectiveUnit === 'ft-in'
                            ? 'bg-frame text-white'
                            : 'text-ink hover:bg-wall-deep'
                        }`}
                      >
                        {copy.unitFeetInches}
                      </button>
                      <button
                        type="button"
                        aria-pressed={effectiveUnit === 'in'}
                        onClick={() => updateField('unit', 'in')}
                        className={`min-h-10 px-3 text-xs font-semibold sm:text-sm ${
                          effectiveUnit === 'in'
                            ? 'bg-frame text-white'
                            : 'text-ink hover:bg-wall-deep'
                        }`}
                      >
                        {copy.unitInches}
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* "Don't know the size? No problem" toggle */}
                <label className="mt-4 flex min-h-12 cursor-pointer items-start gap-3 border border-frame/25 bg-surface shadow-card p-3">
                  <input
                    type="checkbox"
                    checked={values.unknownSize}
                    onChange={(e) => updateField('unknownSize', e.target.checked)}
                    className="mt-1 h-5 w-5 shrink-0 accent-frame"
                  />
                  <span>
                    <span className="block text-sm font-bold text-ink sm:text-base">
                      {copy.unknownSizeToggle}
                    </span>
                    <span className="block text-xs text-ink-soft sm:text-sm">
                      {copy.unknownSizeHint}
                    </span>
                  </span>
                </label>

                {!values.unknownSize ? (
                  <div className="mt-5 space-y-4">
                    {serviceDef.measurementMode === 'running-length' ? (
                      /* Running length for steel railing */
                      <div>
                        <p className="mb-1.5 text-sm font-semibold text-ink">{copy.lengthLabel}</p>
                        <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                          {effectiveUnit === 'ft-in' ? (
                            <label className="block">
                              <span className="text-xs text-ink-soft">{copy.feetShort}</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={values.lengthFeet}
                                onChange={(e) => updateField('lengthFeet', e.target.value)}
                                aria-invalid={Boolean(errors.length)}
                                placeholder="0"
                                className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base font-medium tabular-nums text-ink"
                              />
                            </label>
                          ) : null}
                          <label className="block">
                            <span className="text-xs text-ink-soft">{copy.inchesShort}</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={values.lengthInches}
                              onChange={(e) => updateField('lengthInches', e.target.value)}
                              aria-invalid={Boolean(errors.length)}
                              placeholder="0"
                              className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base font-medium tabular-nums text-ink"
                            />
                          </label>
                        </div>
                        {errors.length ? (
                          <p role="alert" className="mt-1.5 text-sm font-medium text-sign-red-text">
                            {errors.length}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      /* Width & Height inputs */
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="mb-1.5 text-sm font-semibold text-ink">{copy.widthLabel}</p>
                          <div className={`grid gap-2 ${effectiveUnit === 'ft-in' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                            {effectiveUnit === 'ft-in' ? (
                              <label className="block">
                                <span className="text-xs text-ink-soft">{copy.feetShort}</span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={values.widthFeet}
                                  onChange={(e) => updateField('widthFeet', e.target.value)}
                                  aria-invalid={Boolean(errors.width)}
                                  placeholder="5"
                                  className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base font-medium tabular-nums text-ink"
                                />
                              </label>
                            ) : null}
                            <label className="block">
                              <span className="text-xs text-ink-soft">{copy.inchesShort}</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={values.widthInches}
                                onChange={(e) => updateField('widthInches', e.target.value)}
                                aria-invalid={Boolean(errors.width)}
                                placeholder={effectiveUnit === 'in' ? '12' : '0'}
                                className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base font-medium tabular-nums text-ink"
                              />
                            </label>
                          </div>
                          {errors.width ? (
                            <p role="alert" className="mt-1.5 text-sm font-medium text-sign-red-text">
                              {errors.width}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <p className="mb-1.5 text-sm font-semibold text-ink">{copy.heightLabel}</p>
                          <div className={`grid gap-2 ${effectiveUnit === 'ft-in' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                            {effectiveUnit === 'ft-in' ? (
                              <label className="block">
                                <span className="text-xs text-ink-soft">{copy.feetShort}</span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={values.heightFeet}
                                  onChange={(e) => updateField('heightFeet', e.target.value)}
                                  aria-invalid={Boolean(errors.height)}
                                  placeholder="4"
                                  className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base font-medium tabular-nums text-ink"
                                />
                              </label>
                            ) : null}
                            <label className="block">
                              <span className="text-xs text-ink-soft">{copy.inchesShort}</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={values.heightInches}
                                onChange={(e) => updateField('heightInches', e.target.value)}
                                aria-invalid={Boolean(errors.height)}
                                placeholder={effectiveUnit === 'in' ? '18' : '0'}
                                className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base font-medium tabular-nums text-ink"
                              />
                            </label>
                          </div>
                          {errors.height ? (
                            <p role="alert" className="mt-1.5 text-sm font-medium text-sign-red-text">
                              {errors.height}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {/* Quantity & shutters */}
                    <div className="flex flex-wrap items-end gap-4">
                      {serviceDef.measurementMode !== 'running-length' ? (
                        <div className="w-28">
                          <label className="block">
                            <span className="text-sm font-semibold text-ink">
                              {copy.quantityLabel}
                            </span>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={values.quantity}
                              onChange={(e) => updateField('quantity', e.target.value)}
                              aria-invalid={Boolean(errors.quantity)}
                              className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base font-medium tabular-nums text-ink"
                            />
                          </label>
                        </div>
                      ) : null}

                      {serviceDef.supportsShutters ? (
                        <div>
                          <p className="mb-1 text-sm font-semibold text-ink">
                            {copy.shuttersLabel}
                          </p>
                          <div className="inline-flex border border-frame/35 bg-surface shadow-card">
                            {([2, 3] as const).map((count) => (
                              <button
                                key={count}
                                type="button"
                                aria-pressed={values.shutters === count}
                                onClick={() => updateField('shutters', count)}
                                className={`min-h-12 px-4 text-sm font-semibold ${
                                  values.shutters === count
                                    ? 'bg-frame text-white'
                                    : 'text-ink hover:bg-wall-deep'
                                }`}
                              >
                                {count === 2 ? copy.shuttersTwo : copy.shuttersThree}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                    {errors.quantity ? (
                      <p role="alert" className="mt-1 text-sm font-medium text-sign-red-text">
                        {errors.quantity}
                      </p>
                    ) : null}

                    {/* Approximate area / running length readout - NEVER a price */}
                    {serviceDef.measurementMode === 'running-length' &&
                    metrics.lengthTotalInches !== null ? (
                      <div className="border border-frame/25 bg-surface shadow-card p-3.5">
                        <p className="text-sm font-semibold text-ink tabular-nums">
                          {copy.runningLengthPrefix}:{' '}
                          <span className="font-display text-lg font-bold">
                            {formatFeetFromInches(metrics.lengthTotalInches)} {copy.runningLengthUnit}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-ink-soft">{copy.areaApproxNote}</p>
                      </div>
                    ) : null}

                    {serviceDef.measurementMode !== 'running-length' && totalAreaSqFt > 0 ? (
                      <div className="border border-frame/25 bg-surface shadow-card p-3.5">
                        <p className="text-sm font-semibold text-ink tabular-nums">
                          {copy.areaPrefix}:{' '}
                          <span className="font-display text-lg font-bold">
                            {formatAreaSqFt(totalAreaSqFt)} {copy.areaUnit}
                          </span>
                          {metrics.quantity > 1 ? (
                            <span className="ml-2 text-xs font-normal text-ink-soft">
                              ({formatAreaSqFt(singleAreaSqFt)} × {metrics.quantity})
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-soft">{copy.areaApproxNote}</p>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </fieldset>
              </div>

              {/* Step 3: Name, village/area, optional note */}
              <div className="border-t border-frame/20 pt-6">
              <fieldset className="m-0 border-0 p-0">
                <legend className="font-display text-xl font-bold text-ink">
                  {copy.stepDetails}
                </legend>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-ink">{copy.nameLabel}</span>
                    <input
                      type="text"
                      value={values.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder={copy.namePlaceholder}
                      autoComplete="name"
                      className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base text-ink"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-ink">{copy.placeLabel}</span>
                    <input
                      type="text"
                      value={values.place}
                      onChange={(e) => updateField('place', e.target.value)}
                      placeholder={copy.placePlaceholder}
                      className="mt-1 block h-12 w-full rounded-md border border-frame/40 bg-white px-3 text-base text-ink"
                    />
                  </label>
                </div>
                <label className="mt-4 block">
                  <span className="text-sm font-semibold text-ink">{copy.noteLabel}</span>
                  <textarea
                    rows={2}
                    value={values.note}
                    onChange={(e) => updateField('note', e.target.value)}
                    placeholder={copy.notePlaceholder}
                    className="mt-1 block w-full rounded-md border border-frame/40 bg-white px-3 py-2.5 text-base text-ink"
                  />
                </label>
              </fieldset>
              </div>

              {/* Step 4: Choose recipient */}
              <div className="border-t border-frame/20 pt-6">
              <fieldset className="m-0 border-0 p-0">
                <legend className="font-display text-xl font-bold text-ink">
                  {copy.stepContact}
                </legend>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {BUSINESS.contacts.map((person) => {
                    const selected = values.contactId === person.id;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateField('contactId', person.id)}
                        className={`flex min-h-14 items-center justify-between rounded-md border px-4 py-2.5 text-left transition-colors ${
                          selected
                            ? 'border-frame bg-frame text-white'
                            : 'border-frame/35 bg-surface shadow-card text-ink hover:border-frame'
                        }`}
                      >
                        <span>
                          <span className="block font-display text-lg font-bold">
                            {person.name[locale]}
                          </span>
                          <span
                            className={`block font-mono text-xs tabular-nums ${
                              selected ? 'text-alu' : 'text-ink-soft'
                            }`}
                          >
                            {person.phoneDisplay}
                          </span>
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            selected ? 'text-sign-yel' : 'text-ink-soft'
                          }`}
                        >
                          {person.role[locale]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              </div>
            </div>

            {/* Right column: Live drawing + message preview + submit actions */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              {serviceDef.supportsLiveDrawing && !values.unknownSize ? (
                <LiveProportionDrawing
                  kind={values.service === 'aluminium-doors' ? 'door' : 'window'}
                  widthInches={metrics.widthTotalInches}
                  heightInches={metrics.heightTotalInches}
                  widthText={widthText}
                  heightText={heightText}
                  shutters={values.shutters}
                  caption={copy.liveDrawingCaption}
                  note={copy.liveDrawingNote}
                />
              ) : null}

              {/* Message preview */}
              <div className="border border-frame/25 bg-surface shadow-card p-4">
                <p className="font-display text-sm font-bold text-ink">{copy.previewHeading}</p>
                <pre className="m-0 mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-words border-t border-frame/15 pt-2.5 font-body text-sm leading-relaxed text-ink">
                  {message}
                </pre>
              </div>

              {/* Primary WhatsApp anchor + copy + call fallbacks */}
              <div className="space-y-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleOpenWhatsapp}
                  className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-md bg-wa px-5 text-base font-bold text-white no-underline transition-colors hover:bg-wa-hover"
                >
                  <WhatsAppIcon size={20} />
                  <span>{copy.submitWhatsapp}</span>
                </a>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyMessage()}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-frame/40 bg-white px-3 text-sm font-semibold text-ink hover:bg-wall-deep"
                  >
                    {copyState === 'copied' ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                    <span>{copyState === 'copied' ? copy.copiedMessage : copy.copyMessage}</span>
                  </button>
                  <a
                    href={buildTelHref(selectedContact.id)}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-sign-red px-3 text-sm font-bold text-white no-underline hover:bg-sign-red-hover"
                  >
                    <PhoneIcon size={16} />
                    <span>{copy.callInstead}</span>
                  </a>
                </div>

                {/* Live status notice */}
                <div aria-live="polite" className="min-h-6">
                  {statusMessage ? (
                    <p
                      className={`m-0 border p-3 text-sm font-semibold ${
                        validation.valid && statusMessage === copy.openedNotice
                          ? 'border-wa/40 bg-wa/10 text-wa'
                          : 'border-sign-red/40 bg-sign-red/10 text-sign-red-text'
                      }`}
                    >
                      {statusMessage}
                    </p>
                  ) : null}
                  {copyState === 'failed' ? (
                    <p className="m-0 mt-1 text-xs font-medium text-sign-red-text">
                      {copy.copyFailed}
                    </p>
                  ) : null}
                </div>

                <p className="m-0 text-xs leading-relaxed text-ink-soft">{copy.privacyNote}</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
