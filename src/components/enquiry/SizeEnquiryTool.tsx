import { useEffect, useId, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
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
import { SplitHeading } from '../ui/Reveal.tsx';
import { CheckIcon, CopyIcon, PhoneIcon, WhatsAppIcon } from '../ui/Icons.tsx';
import { LiveProportionDrawing } from '../window/LiveProportionDrawing.tsx';

interface SizeEnquiryToolProps {
  locale: Locale;
  initialService?: ServiceSlug;
  heading: string;
  lead?: string;
  /** The heading is the page's main title. */
  pageTitle?: boolean;
}

export function SizeEnquiryTool({
  locale,
  initialService = 'aluminium-windows',
  heading,
  lead,
  pageTitle = false,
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

  const feet = effectiveUnit === 'ft-in';
  const measureInput = (
    label: string,
    unit: string,
    field: 'widthFeet' | 'widthInches' | 'heightFeet' | 'heightInches' | 'lengthFeet' | 'lengthInches',
    invalid: boolean,
    placeholder: string,
  ) => (
    <label className="field">
      <span>{unit}<span className="sr-only"> - {label}</span></span>
      <input type="text" inputMode="numeric" value={values[field]} onChange={(e) => updateField(field, e.target.value)} aria-invalid={invalid} placeholder={placeholder} className="input tabular-nums" />
    </label>
  );
  const choice = (selected: boolean, onClick: () => void, children: ReactNode, key?: string | number) => (
    <button key={key} type="button" aria-pressed={selected} onClick={onClick} className="opt">{children}</button>
  );
  const error = (text?: string) => (text ? <p role="alert" className="err">{text}</p> : null);

  return (
    <section id="enquiry-section" data-hide-float aria-labelledby={`${uid}-heading`} className={pageTitle ? 'px-4 pt-28 pb-16 lg:pt-36' : 'section px-4!'}>
      <div className="centre mb-10">
        <SplitHeading id={`${uid}-heading`} as={pageTitle ? 'h1' : 'h2'} lines={[heading]} />
        <p className="lead mt-3">{lead ?? copy.lead}</p>
      </div>

      <div className="enq">
        <form onSubmit={(e) => e.preventDefault()} noValidate className="card enq-form">
          {/* Work, size and details */}
          <div className="enq-col enq-main">
            <fieldset>
              <legend>{copy.stepWork}</legend>
              <div className="opts">
                {SERVICES.map((svc) => choice(values.service === svc.slug, () => updateField('service', svc.slug), siteCopy.services.items[svc.slug].name, svc.slug))}
              </div>
            </fieldset>

            <fieldset>
              <legend>{copy.stepSize}</legend>
              <div className="grid gap-4">
                <label className="check">
                  <input type="checkbox" checked={values.unknownSize} onChange={(e) => updateField('unknownSize', e.target.checked)} />
                  <span>{copy.unknownSizeToggle}<small>{copy.unknownSizeHint}</small></span>
                </label>

                {!values.unknownSize ? (
                  <>
                    {serviceDef.measurementMode !== 'inches-only' ? (
                      <div role="group" aria-label={copy.unitLabel} className="opts">
                        {choice(feet, () => updateField('unit', 'ft-in'), copy.unitFeetInches)}
                        {choice(!feet, () => updateField('unit', 'in'), copy.unitInches)}
                      </div>
                    ) : null}

                    {serviceDef.measurementMode === 'running-length' ? (
                      <div>
                        <p className="mb-2">{copy.lengthLabel}</p>
                        <div className={feet ? 'pair' : ''}>
                          {feet ? measureInput(copy.lengthLabel, copy.feetShort, 'lengthFeet', Boolean(errors.length), '0') : null}
                          {measureInput(copy.lengthLabel, copy.inchesShort, 'lengthInches', Boolean(errors.length), '0')}
                        </div>
                        {error(errors.length)}
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="mb-2">{copy.widthLabel}</p>
                          <div className={feet ? 'pair' : ''}>
                            {feet ? measureInput(copy.widthLabel, copy.feetShort, 'widthFeet', Boolean(errors.width), '5') : null}
                            {measureInput(copy.widthLabel, copy.inchesShort, 'widthInches', Boolean(errors.width), feet ? '0' : '12')}
                          </div>
                          {error(errors.width)}
                        </div>
                        <div>
                          <p className="mb-2">{copy.heightLabel}</p>
                          <div className={feet ? 'pair' : ''}>
                            {feet ? measureInput(copy.heightLabel, copy.feetShort, 'heightFeet', Boolean(errors.height), '4') : null}
                            {measureInput(copy.heightLabel, copy.inchesShort, 'heightInches', Boolean(errors.height), feet ? '0' : '18')}
                          </div>
                          {error(errors.height)}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-end gap-4">
                      {serviceDef.measurementMode !== 'running-length' ? (
                        <label className="field w-28">
                          <span>{copy.quantityLabel}</span>
                          <input type="text" inputMode="numeric" value={values.quantity} onChange={(e) => updateField('quantity', e.target.value)} aria-invalid={Boolean(errors.quantity)} className="input tabular-nums" />
                        </label>
                      ) : null}
                      {serviceDef.supportsShutters ? (
                        <div role="group" aria-label={copy.shuttersLabel} className="field">
                          <span>{copy.shuttersLabel}</span>
                          <div className="flex gap-2">
                            {([2, 3] as const).map((count) => choice(values.shutters === count, () => updateField('shutters', count), count === 2 ? copy.shuttersTwo : copy.shuttersThree, count))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                    {error(errors.quantity)}

                    {/* Approximate area or running length. Never a price. */}
                    {serviceDef.measurementMode === 'running-length' && metrics.lengthTotalInches !== null ? (
                      <div className="note tabular-nums">
                        {copy.runningLengthPrefix}: <span className="text-lg">{formatFeetFromInches(metrics.lengthTotalInches)} {copy.runningLengthUnit}</span>
                        <p className="text-[13px] text-white/70">{copy.areaApproxNote}</p>
                      </div>
                    ) : null}
                    {serviceDef.measurementMode !== 'running-length' && totalAreaSqFt > 0 ? (
                      <div className="note tabular-nums">
                        {copy.areaPrefix}: <span className="text-lg">{`${formatAreaSqFt(totalAreaSqFt)} ${copy.areaUnit}`}</span>
                        {metrics.quantity > 1 ? <span className="ml-2 text-[13px] text-white/70">({formatAreaSqFt(singleAreaSqFt)} × {metrics.quantity})</span> : null}
                        <p className="text-[13px] text-white/70">{copy.areaApproxNote}</p>
                      </div>
                    ) : null}
                  </>
                ) : null}
              </div>
            </fieldset>

            <fieldset>
              <legend>{copy.stepDetails}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="field">
                  <span>{copy.nameLabel}</span>
                  <input type="text" value={values.name} maxLength={100} onChange={(e) => updateField('name', e.target.value)} placeholder={copy.namePlaceholder} autoComplete="name" className="input" />
                </label>
                <label className="field">
                  <span>{copy.placeLabel}</span>
                  <input type="text" value={values.place} maxLength={120} onChange={(e) => updateField('place', e.target.value)} placeholder={copy.placePlaceholder} className="input" />
                </label>
                <label className="field sm:col-span-2">
                  <span>{copy.noteLabel}</span>
                  <textarea rows={2} value={values.note} maxLength={500} onChange={(e) => updateField('note', e.target.value)} placeholder={copy.notePlaceholder} className="input" />
                </label>
              </div>
            </fieldset>
          </div>

          {/* Who receives it */}
          <div className="enq-col enq-who">
            <fieldset>
              <legend>{copy.stepContact}</legend>
              <div className="grid gap-2">
                {BUSINESS.contacts.map((person) =>
                  choice(values.contactId === person.id, () => updateField('contactId', person.id), (
                    <>
                      {person.name[locale]}
                      <small className="tabular-nums">{person.phoneDisplay}</small>
                    </>
                  ), person.id),
                )}
              </div>
            </fieldset>
            <div>
              <p className="quiet small">{siteCopy.visit.hoursLabel}</p>
              <p className="mt-1 text-[15px]">{BUSINESS.hours.display[locale]}</p>
            </div>
          </div>

          {/* Drawing, message and send buttons */}
          <div className="enq-col enq-send">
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
            <div className="inner">
              <p className="quiet small mb-2">{copy.previewHeading}</p>
              <pre className="msg" tabIndex={0} aria-label={copy.previewHeading}>{message}</pre>
            </div>
            <div className="grid gap-3">
              <a href={waUrl} target="_blank" rel="noopener noreferrer" onClick={handleOpenWhatsapp} className="btn btn-primary btn-block gap-2">
                <WhatsAppIcon size={19} /> {copy.submitWhatsapp}
              </a>
              <div className="grid gap-3 min-[360px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <button type="button" onClick={() => void handleCopyMessage()} className="btn btn-secondary btn-small gap-2 px-2!">
                  {copyState === 'copied' ? <CheckIcon size={16} /> : <CopyIcon size={16} />} {copyState === 'copied' ? copy.copiedMessage : copy.copyMessage}
                </button>
                <a href={buildTelHref(selectedContact.id)} className="btn btn-secondary btn-small gap-2 px-2!"><PhoneIcon size={16} /> {copy.callInstead}</a>
              </div>
              <div aria-live="polite">
                {statusMessage ? <p className={statusMessage === copy.openedNotice ? 'note' : 'err'}>{statusMessage}</p> : null}
                {copyState === 'failed' ? <p className="err">{copy.copyFailed}</p> : null}
              </div>
              <p className="quiet text-[13px]">{copy.privacyNote}</p>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
