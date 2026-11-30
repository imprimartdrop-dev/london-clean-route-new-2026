import {ServiceExamples} from "../components/site/ServiceExamples";
import brandedHeroMedium from "../assets/6946F2FD-E78D-44E7-B145-4DC10A11E592-1280.webp";
import brandedHeroCompact from "../assets/6946F2FD-E78D-44E7-B145-4DC10A11E592-640.webp";
import brandedHeroMobile from "../assets/6946F2FD-E78D-44E7-B145-4DC10A11E592-900.webp";
import {AREA_PATHS,GUIDE_PATHS,organizationSchema,safeJsonLd} from "../lib/seo";
import brandedHero from "../assets/6946F2FD-E78D-44E7-B145-4DC10A11E592.webp";
import tenancyPhoto from "../assets/8E99BFF5-8792-42BE-85B0-B9CB3E0A0D99.webp";
import buildersPhoto from "../assets/0BE17092-01EE-4FD0-8C19-E960D7293714.webp";
import deepPhoto from "../assets/EA4F9977-3A1E-479D-B3AE-425B62C0D7C8.webp";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, ClipboardCheck, Clock3, Home as HomeIcon, MapPin, ShieldCheck, Sparkles, MoveHorizontal } from "lucide-react";
import roomBefore from "../assets/cleaner-room-before.webp";
import roomAfter from "../assets/cleaner-room-after.webp";
import livingPhoto from "../assets/hero-living-room.jpg";
import bedroomPhoto from "../assets/bedroom-shortlet.jpg";
import { useI18n, pick, type DictKey } from "../lib/i18n";
import { FAQS, INITIAL_AREAS, SERVICES, type ServiceSlug } from "../lib/content";
import { serviceFromSearch, serviceQuoteHref } from "../lib/service-quote-link";
import { SERVICE_PATHS } from "../components/site/ServiceLanding";
import { quoteSchema, STEP_SCHEMAS, normalisePostcode, validatePhotos } from "../lib/quote";
import { trackSuccessfulEnquiry, trackQuoteInteraction } from "../lib/conversions";
import { enquiryService, TURNSTILE_SITE_KEY } from "../lib/backend/enquiry-service";
import { TurnstileWidget } from "../components/site/TurnstileWidget";
import type { QuoteInput } from "../lib/quote";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cleaning Services London | GoodSpotless" },
      { name: "description", content: "Professional home and commercial cleaning, end of tenancy, deep cleans, office cleaning and Airbnb changeovers across Greater London. Explore our services and request a free, no-obligation quote." },
      { property: "og:title", content: "GOODSPOTLESS — Cleaning, thoughtfully done" },
      { property: "og:description", content: "Professional cleaning for London homes, tenants and businesses." },
      { property: "og:url", content: "https://goodspotless.uk/" },
    ],
    links: [{ rel: "canonical", href: "https://goodspotless.uk/" }],
  }),
  component: HomePage,
});

function BeforeAfter() {
  const { lang } = useI18n();
  const [split, setSplit] = useState(50);
  const id = useId();
  const sliderRef = useRef<HTMLDivElement>(null);
  const introPlayed = useRef(false);
  const frameRef = useRef<number | null>(null);

  const stopIntro = () => {
    introPlayed.current = true;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  };

  useEffect(() => {
    const element = sliderRef.current;
    if (!element || typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // A single preview sweep on entering the viewport: centre → left → right → centre.
    const points = [
      { at: 0, value: 50 },
      { at: 280, value: 50 },
      { at: 960, value: 18 },
      { at: 1780, value: 82 },
      { at: 2660, value: 50 },
    ];
    const finalPoint = points[points.length - 1]!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || introPlayed.current) return;
      introPlayed.current = true;
      observer.disconnect();
      const startedAt = performance.now();
      const animate = (now: number) => {
        const elapsed = Math.min(finalPoint.at, now - startedAt);
        if (elapsed >= finalPoint.at) {
          setSplit(50);
          frameRef.current = null;
          return;
        }
        let i = 1;
        while (i < points.length - 1 && elapsed > points[i]!.at) i += 1;
        const from = points[i - 1]!;
        const to = points[i]!;
        const progress = Math.max(0, Math.min(1, (elapsed - from.at) / (to.at - from.at)));
        const eased = (1 - Math.cos(Math.PI * progress)) / 2;
        setSplit(from.value + (to.value - from.value) * eased);
        frameRef.current = requestAnimationFrame(animate);
      };
      frameRef.current = requestAnimationFrame(animate);
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
  }, []);

  const update = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width > 0) {
      setSplit(Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)));
    }
  };

  return (
    <div ref={sliderRef} className="lcr-compare" role="group"
      aria-label={lang === "en" ? "Illustrative before and after cleaning comparison" : "Comparação ilustrativa de antes e depois da limpeza"}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        stopIntro();
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) update(event);
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }}>
      <div className="lcr-compare__after">
        <img src={roomAfter} alt={lang === "en" ? "The same London living room, clean and neatly arranged" : "A mesma sala, limpa e organizada"} draggable={false} loading="lazy" decoding="async" />
      </div>
      <div className="lcr-compare__before" style={{ clipPath: "inset(0 " + (100 - split) + "% 0 0)" }}>
        <img src={roomBefore} alt="" draggable={false} loading="lazy" decoding="async" />
      </div>
      <span className="lcr-compare__tag lcr-compare__tag--before">{lang === "en" ? "BEFORE" : "ANTES"}</span>
      <span className="lcr-compare__tag lcr-compare__tag--after">{lang === "en" ? "AFTER" : "DEPOIS"}</span>
      <div className="lcr-compare__bar" style={{ left: split + "%" }} aria-hidden="true">
        <span className="lcr-compare__handle"><MoveHorizontal size={24} /></span>
      </div>
      <input id={id} type="range" min="0" max="100" step="1" value={Math.round(split)}
        aria-label={lang === "en" ? "Move left or right to compare before and after cleaning" : "Mova para esquerda ou direita para comparar antes e depois da limpeza"}
        className="lcr-compare__range"
        onChange={(event) => { stopIntro(); setSplit(Number(event.target.value)); }} />
    </div>
  );
}

type Draft = Omit<QuoteInput, "privacyAccepted"> & { privacyAccepted: boolean };
const INITIAL: Draft = {
  service: "regular-domestic-cleaning", homeType: "flat", bedrooms: 2, bathrooms: 1, sizeSqft: "",
  frequency: "once", postcode: "", date: "", timeWindow: "flexible", notes: "",
  name: "", phone: "", email: "", privacyAccepted: false, marketingOptIn: false, company: "",
};
const EXTRAS = [
  { id: "oven", en: "Inside oven", pt: "Interior do forno" },
  { id: "fridge", en: "Inside fridge", pt: "Interior da geladeira" },
  { id: "windows", en: "Interior windows", pt: "Janelas internas" },
  { id: "carpets", en: "Carpet cleaning", pt: "Limpeza de carpetes" },
  { id: "linen", en: "Linen change", pt: "Troca de roupa de cama" },
  { id: "ironing", en: "Ironing", pt: "Passar roupas" },
];

function QuoteWizard({ initialPostcode = "", initialService }: { initialPostcode?: string; initialService?: ServiceSlug }) {
  const { lang, t } = useI18n();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>(INITIAL);
  useEffect(() => { if (initialService) setDraft(prev => ({...prev, service: initialService, homeType: initialService === "office-cleaning" ? "office" : prev.homeType})); }, [initialService]);
  useEffect(() => { if (initialPostcode) setDraft(prev => ({...prev, postcode: initialPostcode})); }, [initialPostcode]);
  const [extras, setExtras] = useState<string[]>([]);
  const [livingRooms, setLivingRooms] = useState(1);
  const [kitchens, setKitchens] = useState(1);

  const [photos, setPhotos] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(false);
  const [reference, setReference] = useState("");
  const [resultKind, setResultKind] = useState<"preview" | "live">("preview");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetSignal, setCaptchaResetSignal] = useState(0);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const change = <K extends keyof Draft>(field: K, value: Draft[K]) => {
    setDraft(prev => ({ ...prev, [field]: value }));
    setError("");
  };
  const chooseExtra = (value: string) => setExtras(prev => prev.includes(value) ? prev.filter(x => x !== value) : [...prev, value]);
  const next = () => {
    const schema = STEP_SCHEMAS[step - 1];
    if (!schema) return;
    const result = schema.safeParse(draft);
    if (!result.success) {
      const key = result.error.issues[0]?.message as DictKey;
      setError(key?.startsWith("err.") ? t(key) : t("err.required"));
      return;
    }
    setError("");
    if (step === 4) { trackQuoteInteraction("quote_step_completed", 4); setReview(true); return; }
    trackQuoteInteraction("quote_step_completed", step);
    setStep(prev => prev + 1);
  };
  const submit = async () => {
    if (busy) return;
    const notes = [draft.notes, `Living rooms: ${livingRooms}`, `Kitchens: ${kitchens}`, extras.length ? "Requested extras: " + extras.join(", ") : ""].filter(Boolean).join("\n");
    const input = { ...draft, notes };
    const validation = quoteSchema.safeParse(input);
    if (!validation.success) { setError(t("q.error")); return; }
    const photoError = validatePhotos(photos);
    if (photoError) { setError(t(photoError)); return; }
    if (enquiryService.mode === "live" && !captchaToken) {
      setError(lang === "en" ? "Please complete the security verification." : "Conclua a verificação de segurança.");
      return;
    }
    setBusy(true); setError("");
    try {
      const result = await enquiryService.submitEnquiry(validation.data, { startedAt, photos, captchaToken });
      if (result.mode === "preview" || result.mode === "live") {
        setResultKind(result.mode);
        setReference(result.reference);
        if (result.mode === "live") trackSuccessfulEnquiry(result.reference);
      } else {
        const messages = { validation: ["Check your details and try again.", "Confira seus dados e tente novamente."], rate_limited: ["Please wait before trying again.", "Aguarde antes de tentar novamente."], security: ["Security verification failed. Please retry.", "A verificação de segurança falhou. Tente novamente."], network: ["Could not connect to the server. Check your connection.", "Não foi possível conectar ao servidor. Verifique sua conexão."], configuration: ["The form is temporarily unavailable.", "O formulário está temporariamente indisponível."], unavailable: ["The server could not confirm your request. Please contact us before resubmitting.", "O servidor não confirmou seu pedido. Entre em contato antes de reenviar."] };
        setError(messages[result.code][lang === "en" ? 0 : 1]);
        if (enquiryService.mode === "live") setCaptchaResetSignal(n => n + 1);
      }
    } catch {
      setError(t("q.error"));
      if (enquiryService.mode === "live") setCaptchaResetSignal(n => n + 1);
    } finally { setBusy(false); }
  };
  const inputClass = "lcr-field";
  const serviceChosen = SERVICES.find(s => s.slug === draft.service);
  if (reference) return (
    <div className="lcr-quote-success" role="status">
      <div className="lcr-success-mark"><Check size={30}/></div>
      <p className="eyebrow">{resultKind === "live" ? (lang === "en" ? "REQUEST RECEIVED" : "PEDIDO RECEBIDO") : (lang === "en" ? "DEMONSTRATION COMPLETE" : "DEMONSTRAÇÃO CONCLUÍDA")}</p>
      <h3 className="mt-4 text-3xl md:text-4xl">{resultKind === "live" ? (lang === "en" ? "Thanks — we've received your enquiry." : "Obrigado! Recebemos seu pedido.") : t("q.previewDoneTitle")}</h3>
      <p className="mt-4 text-muted-foreground max-w-xl mx-auto">{resultKind === "live" ? (lang === "en" ? "We'll review the cleaning details and your preferred date, then get in touch to discuss the work, availability and price. There's nothing to pay now, and your cleaning appointment isn't booked yet." : "Vamos analisar os detalhes da limpeza e a data que você prefere. Depois, entraremos em contato para conversar sobre o serviço, a disponibilidade e o valor. Você não precisa pagar agora e a limpeza ainda não está agendada.") : t("q.previewDoneText")}</p>
      <p className="mt-5 text-sm text-muted-foreground">{lang === "en" ? "Your reference" : "Sua referência"}</p>
      <p className="mt-1 text-xl font-semibold">{reference}</p>
      <button type="button" className="lcr-button mt-7" onClick={() => {setReference("");setDraft(INITIAL);setExtras([]);setLivingRooms(1);setKitchens(1);setPhotos([]);setStep(1);setReview(false);setStartedAt(Date.now());}}>
        {resultKind === "live" ? (lang === "en" ? "Send another enquiry" : "Fazer outro pedido") : t("q.again")} <ArrowRight size={18}/>
      </button>
    </div>
  );
  return (
    <div className="lcr-quote-layout">
      <div className="lcr-quote-intro">
        <p className="eyebrow">{lang === "en" ? "YOUR CLEANING, YOUR WAY" : "A LIMPEZA DO SEU JEITO"}</p>
        <h2>{lang === "en" ? "Tell us about your space." : "Conte-nos sobre seu espaço."}</h2>
        <p className="mt-5 text-muted-foreground">{lang === "en" ? "A few simple details are all we need to prepare a thoughtful, tailored quote." : "Com alguns detalhes, podemos preparar um orçamento personalizado para você."}</p>
        <div className="lcr-quote-asides">
          <div><ShieldCheck size={20}/><span>{lang === "en" ? "No obligation to book" : "Sem compromisso de contratar"}</span></div>
          <div><Clock3 size={20}/><span>{lang === "en" ? "Around two minutes" : "Cerca de dois minutos"}</span></div>
          <div><ClipboardCheck size={20}/><span>{lang === "en" ? "Personalised quote" : "Orçamento personalizado"}</span></div>
        </div>
      </div>
      <div className="lcr-quote-card">
        {enquiryService.mode === "preview" && <div className="lcr-preview-warning" role="status">
          <ShieldCheck size={16} aria-hidden="true"/>
          <span>{lang === "en" ? "Preview mode: forms are not connected or delivered yet." : "Modo prévia: os formulários ainda não enviam nem armazenam pedidos."}</span>
        </div>}
        <div className="flex items-center justify-between gap-3 mb-3">
          <p className="eyebrow !text-[11px]">{t("q.step")} {step} {t("q.of")} 4</p>
          <span className="text-xs text-muted-foreground">{Math.round(step / 4 * 100)}%</span>
        </div>
        <div className="lcr-progress" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={4} aria-label={t("q.step")}>
          <span style={{ width: step * 25 + "%" }}/>
        </div>
        {!review ? <>
          <h3 className="mt-7 mb-5 text-2xl md:text-3xl">{t(("q.s" + step) as DictKey)}</h3>
          {step === 1 && <div className="space-y-5">
            <fieldset><legend className="lcr-label">{t("q.service")}</legend>
              <div className="grid grid-cols-2 gap-2">
                {SERVICES.map(s => <button type="button" key={s.slug} aria-pressed={draft.service === s.slug} className={"lcr-choice" + (draft.service === s.slug ? " lcr-choice--selected" : "")} onClick={() => change("service", s.slug)}>
                  <span>{pick(s.name, lang)}</span><small>{pick(s.short, lang)}</small>
                </button>)}
              </div>
            </fieldset>
            <label className="block"><span className="lcr-label">{t("q.homeType")}</span>
              <select className={inputClass} value={draft.homeType} onChange={e => change("homeType", e.target.value as Draft["homeType"])}>
                {(["flat","house","studio","office","other"] as const).map(k=><option key={k} value={k}>{t(("q.home." + k) as DictKey)}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label><span className="lcr-label">{t("q.bedrooms")}</span><select className={inputClass} value={draft.bedrooms} onChange={e=>change("bedrooms", Number(e.target.value))}>{Array.from({length:11}, (_,i)=><option key={i}>{i}</option>)}</select></label>
              <label><span className="lcr-label">{t("q.bathrooms")}</span><select className={inputClass} value={draft.bathrooms} onChange={e=>change("bathrooms", Number(e.target.value))}>{Array.from({length:11}, (_,i)=><option key={i}>{i}</option>)}</select></label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label><span className="lcr-label">{lang === "en" ? "Living rooms" : "Salas"}</span><select className={inputClass} value={livingRooms} onChange={e => setLivingRooms(Number(e.target.value))}>{Array.from({length:11}, (_,i) => <option key={i} value={i}>{i}</option>)}</select></label>
              <label><span className="lcr-label">{lang === "en" ? "Kitchens" : "Cozinhas"}</span><select className={inputClass} value={kitchens} onChange={e => setKitchens(Number(e.target.value))}>{Array.from({length:11}, (_,i) => <option key={i} value={i}>{i}</option>)}</select></label>
            </div>
            <label className="block"><span className="lcr-label">{t("q.size")}</span><input className={inputClass} value={draft.sizeSqft} onChange={e=>change("sizeSqft",e.target.value)} inputMode="numeric" placeholder="e.g. 900"/></label>
          </div>}
          {step === 2 && <div className="space-y-4">
            <label className="block"><span className="lcr-label">{t("q.frequency")}</span>
              <select className={inputClass} value={draft.frequency} onChange={e=>change("frequency",e.target.value as Draft["frequency"])}>
                {(["once","weekly","fortnightly","monthly","unsure"] as const).map(k=><option key={k} value={k}>{t(("q.freq." + k) as DictKey)}</option>)}
              </select>
            </label>
            <label className="block"><span className="lcr-label">{t("q.postcode")}</span><input autoComplete="postal-code" className={inputClass} value={draft.postcode} onChange={e=>change("postcode",e.target.value)} onBlur={()=>change("postcode",normalisePostcode(draft.postcode))} placeholder="SW11 3RA"/></label>
            <label className="block"><span className="lcr-label">{t("q.date")}</span><input className={inputClass} type="date" min={new Date().toISOString().slice(0,10)} value={draft.date} onChange={e=>change("date",e.target.value)}/></label>
            <label className="block"><span className="lcr-label">{t("q.window")}</span>
              <select className={inputClass} value={draft.timeWindow} onChange={e=>change("timeWindow",e.target.value as Draft["timeWindow"])}>
                {(["morning","afternoon","evening","flexible"] as const).map(k=><option key={k} value={k}>{t(("q.win." + k) as DictKey)}</option>)}
              </select>
            </label>
            <p className="text-xs text-muted-foreground">{lang==="en"?"Preferred dates are not confirmed bookings. We will check your area and availability.":"Datas preferidas não significam reserva confirmada. Verificaremos a região e a disponibilidade."}</p>
          </div>}
          {step === 3 && <div className="space-y-5">
            <fieldset><legend className="lcr-label">{lang === "en" ? "Would you like anything extra?" : "Precisa de algum serviço adicional?"}</legend>
              <div className="grid grid-cols-2 gap-2">{EXTRAS.map(e=><button key={e.id} type="button" aria-pressed={extras.includes(e.id)} className={"lcr-extra"+(extras.includes(e.id)?" lcr-extra--selected":"")} onClick={()=>chooseExtra(e.id)}>
                <span className="lcr-extra__tick">{extras.includes(e.id) && <Check size={13}/>}</span>{lang==="en"?e.en:e.pt}
              </button>)}</div>
            </fieldset>
            <label className="block"><span className="lcr-label">{t("q.notes")}</span>
              <textarea className={inputClass+" min-h-28"} rows={4} maxLength={1000} placeholder={t("q.notesPh")} value={draft.notes ?? ""} onChange={e=>change("notes",e.target.value)}/>
            </label>
            {enquiryService.mode === "preview" ? <label className="block"><span className="lcr-label">{t("q.photos")}</span>
              <input className={inputClass} type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={e=>{
                const files = Array.from(e.currentTarget.files||[]);
                const issue = validatePhotos(files);
                if (issue) {setError(t(issue));setPhotos([]);} else {setError("");setPhotos(files);}
              }}/>
              <span className="block mt-2 text-xs text-muted-foreground">{t("q.photosHint")}</span>
            </label> : <p className="text-xs text-muted-foreground">{lang === "en" ? "You may send photos when we reply. Photo upload is not available in this form yet." : "Você poderá enviar fotos quando respondermos. O envio de fotos por este formulário ainda não está disponível."}</p>}
          </div>}
          {step === 4 && <div className="space-y-4">
            <label className="block"><span className="lcr-label">{t("q.name")}</span><input className={inputClass} autoComplete="name" value={draft.name} onChange={e=>change("name",e.target.value)}/></label>
            <label className="block"><span className="lcr-label">{t("q.phone")}</span><input className={inputClass} autoComplete="tel" type="tel" placeholder="Phone / Telefone" value={draft.phone} onChange={e=>change("phone",e.target.value)}/><span className="block text-xs text-muted-foreground mt-1">{t("q.phoneHint")}</span></label>
            <label className="block"><span className="lcr-label">{t("q.email")}</span><input className={inputClass} autoComplete="email" type="email" value={draft.email} onChange={e=>change("email",e.target.value)}/></label>
            <label className="lcr-check"><input type="checkbox" checked={draft.privacyAccepted} onChange={e=>change("privacyAccepted",e.target.checked)}/><span>{t("q.privacy")}</span></label>
            <label className="lcr-check"><input type="checkbox" checked={draft.marketingOptIn} onChange={e=>change("marketingOptIn",e.target.checked)}/><span>{t("q.marketing")}</span></label>
            <input tabIndex={-1} aria-hidden="true" autoComplete="off" value={draft.company||""} onChange={e=>change("company",e.target.value)} className="absolute opacity-0 pointer-events-none h-px w-px" />
          </div>}
        </> : <>
          <h3 className="mt-7 mb-4 text-2xl md:text-3xl">{t("q.review")}</h3>
          <div className="lcr-review">
            <div><span>{t("q.service")}</span><strong>{serviceChosen?pick(serviceChosen.name,lang):"—"}</strong></div>
            <div><span>{t("q.homeType")}</span><strong>{t(("q.home."+draft.homeType) as DictKey)} · {draft.bedrooms} {t("q.bedrooms").toLowerCase()} · {draft.bathrooms} {t("q.bathrooms").toLowerCase()}</strong></div>
            <div><span>{lang === "en" ? "Living rooms / kitchens" : "Salas / cozinhas"}</span><strong>{livingRooms} / {kitchens}</strong></div>
            <div><span>{t("q.frequency")}</span><strong>{t(("q.freq."+draft.frequency) as DictKey)}</strong></div>
            <div><span>{t("q.postcode")}</span><strong>{normalisePostcode(draft.postcode)}</strong></div>
            <div><span>{t("q.date")}</span><strong>{draft.date}</strong></div>
            <div><span>{t("q.window")}</span><strong>{t(("q.win."+draft.timeWindow) as DictKey)}</strong></div>
            {extras.length > 0 && <div><span>{lang === "en" ? "Additional services" : "Serviços extras"}</span><strong>{extras.map(id => { const extra = EXTRAS.find(item => item.id === id); return extra ? (lang === "en" ? extra.en : extra.pt) : id; }).join(", ")}</strong></div>}
            <div><span>{t("q.name")}</span><strong>{draft.name}</strong></div>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{enquiryService.mode === "live"
            ? (lang === "en"
              ? "Please check your details before sending. We will contact you to discuss a personalised quote; this is not a confirmed booking."
              : "Confira seus dados antes de enviar. Entraremos em contato para preparar o orçamento; isto ainda não é uma reserva confirmada.")
            : t("q.pendingText")}</p>
          {enquiryService.mode === "live" && <div className="mt-5">
            <TurnstileWidget siteKey={TURNSTILE_SITE_KEY} onToken={setCaptchaToken} resetSignal={captchaResetSignal}/>
            <p className="mt-2 text-xs text-muted-foreground">{lang === "en" ? "Security verification is required before submitting." : "É necessário concluir a verificação de segurança antes de enviar."}</p>
          </div>}
        </>}
        {error && <p className="mt-5 rounded-md bg-red-50 text-red-800 px-4 py-3 text-sm" role="alert">{error}</p>}
        <div className="mt-7 flex gap-3 items-center justify-between">
          <button type="button" disabled={step===1&&!review} onClick={()=>{setError("");if(review)setReview(false);else setStep(s=>Math.max(1,s-1));}} className="lcr-button-back"><ChevronLeft size={17}/>{t("q.back")}</button>
          <button type="button" disabled={busy} className="lcr-button" onClick={review?submit:next}>
            {busy ? t("q.submitting") : review ? (enquiryService.mode === "live" ? (lang === "en" ? "Send enquiry" : "Enviar pedido") : t("q.submit")) : step===4 ? t("q.review") : t("q.next")}
            {!busy && <ArrowRight size={18}/>}
          </button>
        </div>
      </div>
    </div>
  );
}

function HomePage() {
  const { lang, t } = useI18n();
  const [postcode,setPostcode] = useState("");
  const [quotePostcode,setQuotePostcode] = useState("");
  const [quoteService,setQuoteService] = useState<ServiceSlug | undefined>();
  useEffect(() => { setQuoteService(serviceFromSearch(window.location.search)); }, []);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(organizationSchema)}}/>
      <section className="gs-hero">
        <picture><source media="(max-width: 420px)" srcSet={brandedHeroCompact}/><source media="(max-width: 640px)" srcSet={brandedHeroMobile}/><source media="(max-width: 1280px)" srcSet={brandedHeroMedium}/><img className="gs-hero-photo" src={brandedHero} width={1672} height={941} fetchPriority="high" decoding="async" alt={lang==="en"?"Illustrative London home cleaning":"Imagem ilustrativa de limpeza residencial"}/></picture>
        <div className="container-page gs-hero-copy">
          <p className="gs-gold">{lang==="en"?"PROFESSIONAL CLEANING ACROSS LONDON":"LIMPEZA PROFISSIONAL EM TODA LONDRES"}</p>
          <h1>{lang==="en"?"Cleaning services in London.":"Serviços de limpeza em Londres."}<br/><span>{lang==="en"?"More time for you.":"Mais tempo para você."}</span></h1>
          <p>{lang==="en"?"Professional home and office cleaning tailored to your needs. Simple pricing and hassle-free quotes.":"Limpeza residencial e comercial adaptada às suas necessidades. Preços claros e orçamento sem complicação."}</p>
          <p className="gs-price">£19.90 <small>{lang==="en"?"from / hour · regular cleaning, minimum 3 hours":"a partir de / hora · limpeza regular, mínimo 3 horas"}</small></p>
          <form className="gs-postcode" onSubmit={e=>{e.preventDefault();setQuotePostcode(normalisePostcode(postcode));document.getElementById("quote")?.scrollIntoView({behavior:"smooth"});}}>
            <h2>{lang==="en"?"Find your local cleaner":"Encontre seu profissional"}</h2>
            <input required autoComplete="postal-code" aria-label={lang==="en"?"Postcode":"Código postal"} placeholder={lang==="en"?"Enter your postcode":"Informe seu postcode"} value={postcode} onChange={e=>setPostcode(e.target.value)}/>
            <button className="lcr-button" type="submit">{lang==="en"?"Get My Free Quote":"Pedir orçamento gratuito"} <ArrowRight size={18}/></button>
            <small>{lang==="en"?"No obligation · Quick and easy":"Sem compromisso · Rápido e fácil"}</small>
          </form>
          <a className="gs-whatsapp" onClick={()=>trackQuoteInteraction("whatsapp_click")} href="https://wa.me/447999873253" target="_blank" rel="noopener noreferrer">{lang==="en"?"Chat with us on WhatsApp":"Fale conosco pelo WhatsApp"}</a>
        </div>
      </section>

      <section className="lcr-intro-band">
        <div className="container-page grid gap-8 md:grid-cols-3">
          <div><ShieldCheck size={22}/><span>{lang==="en"?"Carefully considered service":"Atendimento cuidadoso"}</span></div>
          <div><Sparkles size={22}/><span>{lang==="en"?"A beautifully refreshed space":"Ambientes renovados"}</span></div>
          <div><MapPin size={22}/><span>{lang==="en"?"Serving all of London":"Atendemos toda Londres"}</span></div>
        </div>
      </section>

      <section id="difference" className="lcr-section container-page">
        <div className="lcr-section-heading">
          <div><p className="eyebrow">{lang==="en"?"THE DIFFERENCE IS IN THE DETAIL":"A DIFERENÇA ESTÁ NOS DETALHES"}</p>
            <h2>{lang==="en"?"A space that feels like new.":"Um ambiente com cara de novo."}</h2>
          </div>
          <p>{lang==="en"?"Move the slider to see how a refreshed space can change the feeling of a room.":"Arraste o controle para visualizar a transformação de um ambiente renovado."}</p>
        </div>
        <BeforeAfter/>
        <p className="lcr-illustration-note">{lang==="en"?"Illustrative before-and-after visualisation. These digitally staged images demonstrate the cleaning comparison and do not document a real client visit.":"Comparação ilustrativa de antes e depois. Estas imagens foram preparadas digitalmente para demonstrar a transformação e não documentam um atendimento real."}</p>
      </section>

      <section id="quote" className="lcr-quote-section">
        <div className="container-page"><QuoteWizard initialPostcode={quotePostcode} initialService={quoteService}/></div>
      </section>

      <section id="services" className="lcr-section container-page">
        <div className="lcr-section-heading">
          <div><p className="eyebrow">{lang==="en"?"WHAT WE DO":"O QUE FAZEMOS"}</p><h2>{lang==="en"?"Every space deserves exceptional care.":"Cada espaço merece cuidado especial."}</h2></div>
          <p>{lang==="en"?"From regular visits to the deepest reset, choose a service that suits your home and your life.":"De visitas regulares à limpeza mais completa, escolha o serviço ideal para o seu espaço."}</p>
        </div>
        <div className="lcr-service-grid">
          {SERVICES.map((s,i)=><a href={serviceQuoteHref(s.slug)} className="lcr-service-card" key={s.slug}>
            <img className="gs-service-photo" src={[livingPhoto,deepPhoto,tenancyPhoto,bedroomPhoto,roomAfter,buildersPhoto][i]} alt="" loading="lazy"/><strong className="gs-card-price">{["£19.90/h","£26.90/h","£149","", "£22.90/h",""][i] ? (lang==="en"?"From ":"A partir de ")+["£19.90/h","£26.90/h","£149","","£22.90/h",""][i] : (lang==="en"?"Free quote":"Orçamento gratuito")}</strong>
            <div className="lcr-service-card__icon">{i===0?<HomeIcon size={28}/>:i===3?<Clock3 size={28}/>:<Sparkles size={28}/>}</div>
            <h3>{pick(s.name,lang)}</h3>
            <p>{pick(s.intro,lang)}</p>
            <span className="lcr-service-more">{lang==="en"?"Request a quote":"Pedir orçamento"} <ArrowUpRight size={17}/></span>
          </a>)}
        </div>
        <nav aria-label={lang==="en"?"Cleaning service details":"Detalhes dos serviços"} className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">{SERVICES.map(s=><a key={s.slug} href={SERVICE_PATHS[s.slug]} className="underline">{pick(s.name,lang)}</a>)}</nav>
      </section>

      <section id="how" className="lcr-how">
        <div className="container-page grid lg:grid-cols-2 gap-10 lg:gap-20 items-center">
          <div className="lcr-how__image"><img src={bedroomPhoto} alt={lang==="en"?"Beautifully presented calm bedroom":"Quarto aconchegante bem organizado"} loading="lazy"/><span>{lang==="en"?"ROOM TO FEEL AT HOME":"UM LAR PARA APROVEITAR"}</span></div>
          <div><p className="eyebrow">{lang==="en"?"OUR APPROACH":"NOSSA FORMA DE TRABALHAR"}</p>
            <h2 className="mt-4 text-4xl md:text-5xl">{lang==="en"?"Simple from the first hello.":"Simples desde o primeiro contato."}</h2>
            <p className="mt-5 text-muted-foreground">{lang==="en"?"No complicated process. Just a thoughtful service, tailored to your property.":"Sem complicação. Um serviço cuidadoso e adaptado ao seu imóvel."}</p>
            <div className="mt-9 space-y-6">
              {([1,2,3,4] as const).map(n=><div className="lcr-how-step" key={n}>
                <span>0{n}</span><div><h3>{t(("how."+n) as DictKey)}</h3><p>{t(("how."+n+"t") as DictKey)}</p></div>
              </div>)}
            </div>
            <a href="#quote" className="lcr-text-link mt-9 inline-flex">{t("cta.quote")} <ArrowRight size={18}/></a>
          </div>
        </div>
      </section>

      <div className="container-page py-12"><ServiceExamples/></div>

      <section id="areas" className="lcr-section container-page">
        <div className="lcr-section-heading"><div><p className="eyebrow">{lang==="en"?"COVERING ALL LONDON":"ATENDIMENTO POR REGIÃO"}</p><h2>{t("home.areasTitle")}</h2></div><p>{t("home.areasLead")}</p></div>
        <div className="lcr-areas">{INITIAL_AREAS.map(a=><span key={a.district}><MapPin size={15}/><b>{a.district}</b> {a.name}</span>)}</div>
        <p className="text-sm text-muted-foreground mt-5">{t("areas.disclaimer")}</p>
        <nav aria-label={lang==="en"?"Local cleaning guides":"Guias locais"} className="mt-6 flex flex-wrap gap-4">{Object.entries(AREA_PATHS).map(([name,path])=><a key={path} href={path} className="underline capitalize">{lang==="en"?"Cleaners in ":"Limpeza em "}{name}</a>)}</nav>
        <nav aria-label={lang==="en"?"Cleaning advice":"Orientações sobre limpeza"} className="mt-5 flex flex-wrap gap-4"><a href={GUIDE_PATHS.prices} className="underline">{lang==="en"?"Cleaning prices in London":"Preços de limpeza em Londres"}</a><a href={GUIDE_PATHS.moving} className="underline">{lang==="en"?"End of tenancy cleaning checklist":"Checklist de limpeza de fim de contrato"}</a></nav>
      </section>

      <section id="faqs" className="lcr-faq">
        <div className="container-page grid md:grid-cols-[0.85fr_1.15fr] gap-12">
          <div><p className="eyebrow">{lang==="en"?"GOOD TO KNOW":"BOM SABER"}</p><h2 className="mt-4 text-4xl md:text-5xl">{t("faqs.title")}</h2><p className="mt-5 text-muted-foreground">{lang==="en"?"A few answers before we get started.":"Algumas respostas antes de começar."}</p></div>
          <div>{FAQS.map((faq,i)=><details key={i} className="lcr-faq-item"><summary>{pick(faq.q,lang)}<span>+</span></summary><p>{pick(faq.a,lang)}</p></details>)}</div>
        </div>
      </section>

      <section id="contact" className="lcr-bottom-cta">
        <div className="container-page text-center">
          <p className="eyebrow !text-[var(--color-sage)]">{lang==="en"?"A FRESH START":"UM NOVO COMEÇO"}</p>
          <h2 className="mt-5">{lang==="en"?"Let the space feel like yours again.":"Deixe seu espaço renovado de novo."}</h2>
          <p className="mt-5 text-white/70">{lang==="en"?"Tell us what you need. We’ll take care of the details.":"Conte o que você precisa. Nós cuidamos dos detalhes."}</p>
          <a href="#quote" className="lcr-button lcr-button--cream mt-8">{t("cta.quote")} <ArrowRight size={18}/></a>
        </div>
      </section>

      <a
        onClick={() => trackQuoteInteraction("whatsapp_click")}
        href={"https://wa.me/447999873253?text=" + encodeURIComponent("Hello GoodSpotless! I would like a quote for cleaning services.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={lang === "en" ? "Chat with GoodSpotless on WhatsApp (opens a new tab)" : "Fale com a GoodSpotless pelo WhatsApp (abre nova aba)"}
        className="fixed right-4 z-40 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#176b3a] px-4 text-sm font-semibold text-white shadow-lg hover:bg-[#12552e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176b3a] sm:right-6"
        style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.86L2 22l5.28-1.39A9.94 9.94 0 1 0 12.04 2Zm0 18.07a8.1 8.1 0 0 1-4.14-1.13l-.3-.18-3.13.82.84-3.05-.2-.31a8.14 8.14 0 1 1 6.93 3.85Zm4.46-6.1c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.96-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.48-1.39-1.73-.14-.25-.01-.38.11-.5l.37-.43c.12-.15.16-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.13.16 1.75 2.67 4.24 3.74.59.25 1.05.4 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>
        <span className="hidden sm:inline">{lang === "en" ? "Chat on WhatsApp" : "Fale pelo WhatsApp"}</span>
      </a>

      <section id="quote-end" className="lcr-quote-section lcr-quote-section--final" aria-label={lang === "en" ? "Request your cleaning quote" : "Peça seu orçamento de limpeza"}>
        <div className="container-page"><QuoteWizard/></div>
      </section>
    </>
  );
}
