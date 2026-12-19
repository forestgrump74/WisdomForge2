import { FormEvent, useRef, useState } from 'react';
import { Check, Trash2, Upload } from 'lucide-react';
import {
  METAL_TYPE_OPTIONS,
  PIECE_TYPE_OPTIONS,
  WOOD_TYPE_OPTIONS,
} from '../data/catalog';
import {
  CustomOrderRequest,
  GeneralInquiry,
  ReferenceImage,
  StoreSettings,
} from '../types';

interface ContactPageProps {
  settings: StoreSettings;
  onSubmitCustomOrder: (request: CustomOrderRequest) => void;
  onSubmitInquiry: (inquiry: GeneralInquiry) => void;
}

const MAX_IMAGES = 4;
const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export function ContactPage({
  settings,
  onSubmitCustomOrder,
  onSubmitInquiry,
}: ContactPageProps) {
  const [mode, setMode] = useState<'custom' | 'general'>('custom');

  // Custom Order Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [desiredDate, setDesiredDate] = useState('');
  const [pieceType, setPieceType] = useState(PIECE_TYPE_OPTIONS[0]);
  const [materialCategory, setMaterialCategory] = useState<'metal' | 'wood' | 'combined'>('combined');
  const [selectedWoods, setSelectedWoods] = useState<string[]>(['American Black Walnut']);
  const [selectedMetals, setSelectedMetals] = useState<string[]>(['High-Carbon Steel']);
  const [unitSystem, setUnitSystem] = useState<'in' | 'cm'>('in');
  const [lengthVal, setLengthVal] = useState('12.5');
  const [widthVal, setWidthVal] = useState('3.25');
  const [thicknessVal, setThicknessVal] = useState('0.25');
  const [finishStyle, setFinishStyle] = useState('Oil-Blackened & Beeswax');
  const [handleStyle, setHandleStyle] = useState('Twisted Forged Stem');
  const [engravingText, setEngravingText] = useState('');
  const [budgetRange, setBudgetRange] = useState('$150–$300');
  const [notes, setNotes] = useState('');
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedCustomOrder, setSubmittedCustomOrder] = useState<CustomOrderRequest | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // General Inquiry state
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqSubject, setInqSubject] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqError, setInqError] = useState('');
  const [submittedInquiry, setSubmittedInquiry] = useState<GeneralInquiry | null>(null);

  const toggleSelection = (
    item: string,
    current: string[],
    setter: (next: string[]) => void
  ) => {
    if (current.includes(item)) {
      setter(current.filter((v) => v !== item));
    } else {
      setter([...current, item]);
    }
  };

  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError('');

    const remainingSlots = MAX_IMAGES - referenceImages.length;
    if (remainingSlots <= 0) {
      setUploadError(`You can attach up to ${MAX_IMAGES} reference images.`);
      return;
    }

    const toProcess = Array.from(files).slice(0, remainingSlots);
    toProcess.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setUploadError('Only image files (JPG, PNG, WebP) can be uploaded.');
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setUploadError(`${file.name} exceeds the 2 MB per-image limit.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) return;
        setReferenceImages((prev) => {
          if (prev.length >= MAX_IMAGES) return prev;
          return [
            ...prev,
            {
              id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: file.name,
              size: file.size,
              dataUrl: result,
            },
          ];
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const removeReferenceImage = (id: string) => {
    setReferenceImages((prev) => prev.filter((img) => img.id !== id));
    setUploadError('');
  };

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim() || !email.trim() || !notes.trim()) {
      setFormError('Please fill in your name, email address, and project notes.');
      return;
    }
    if ((materialCategory === 'wood' || materialCategory === 'combined') && selectedWoods.length === 0) {
      setFormError('Please select at least one wood type.');
      return;
    }
    if ((materialCategory === 'metal' || materialCategory === 'combined') && selectedMetals.length === 0) {
      setFormError('Please select at least one metal type.');
      return;
    }

    const req: CustomOrderRequest = {
      id: `CO-${Math.floor(2000 + Math.random() * 7999)}`,
      createdAt: new Date().toISOString(),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      desiredDate,
      pieceType,
      materialCategory,
      woodTypes: materialCategory === 'metal' ? [] : selectedWoods,
      metalTypes: materialCategory === 'wood' ? [] : selectedMetals,
      unitSystem,
      length: lengthVal.trim(),
      width: widthVal.trim(),
      thickness: thicknessVal.trim(),
      finishStyle,
      handleStyle,
      engravingText: engravingText.trim(),
      budgetRange,
      notes: notes.trim(),
      referenceImages,
      status: 'New',
    };

    onSubmitCustomOrder(req);
    setSubmittedCustomOrder(req);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetCustomForm = () => {
    setSubmittedCustomOrder(null);
    setName('');
    setEmail('');
    setPhone('');
    setDesiredDate('');
    setEngravingText('');
    setNotes('');
    setReferenceImages([]);
    setFormError('');
  };

  const handleGeneralSubmit = (e: FormEvent) => {
    e.preventDefault();
    setInqError('');
    if (!inqName.trim() || !inqEmail.trim() || !inqMessage.trim()) {
      setInqError('Please fill in your name, email, and message.');
      return;
    }
    const inquiry: GeneralInquiry = {
      id: `INQ-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt: new Date().toISOString(),
      name: inqName.trim(),
      email: inqEmail.trim(),
      subject: inqSubject.trim() || 'General Question',
      message: inqMessage.trim(),
    };
    onSubmitInquiry(inquiry);
    setSubmittedInquiry(inquiry);
    setInqName('');
    setInqEmail('');
    setInqSubject('');
    setInqMessage('');
  };

  const formatFileSize = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${Math.max(1, Math.round(bytes / 1024))} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-20 animate-settle">
      {/* Header */}
      <div className="pb-10 border-b border-[#342B22] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs tracking-[0.16em] text-[#C98A3C]">
            Contact &amp; Custom Commissions
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-medium text-[#F2EAE0]"
            style={{ textWrap: 'balance' }}
          >
            Commission a Custom Piece
          </h1>
          <p className="text-base text-[#B8AA98] leading-relaxed">
            Share exact dimensions, preferred hardwoods or forged metals, and reference images. Curtis reviews every request personally and replies with timing and pricing.
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex items-center gap-1 p-1 bg-[#181410] border border-[#2C241D] rounded-sm w-fit shrink-0">
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
              mode === 'custom'
                ? 'bg-[#C98A3C] text-[#14100C] font-semibold'
                : 'text-[#B8AA98] hover:text-[#F2EAE0]'
            }`}
          >
            Custom Order Request
          </button>
          <button
            type="button"
            onClick={() => setMode('general')}
            className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
              mode === 'general'
                ? 'bg-[#C98A3C] text-[#14100C] font-semibold'
                : 'text-[#B8AA98] hover:text-[#F2EAE0]'
            }`}
          >
            General Message
          </button>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Main Form Column */}
        <div className="lg:col-span-8">
          {mode === 'custom' ? (
            submittedCustomOrder ? (
              <div className="border border-[#C98A3C]/45 bg-[#181410] p-8 sm:p-10 space-y-6 animate-settle">
                <div className="flex items-center gap-3 text-[#DDA052]">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#C98A3C]/20">
                    <Check className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-sm tabular-nums">
                    Request {submittedCustomOrder.id} Received
                  </span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl text-[#F2EAE0]">
                  Thank you, {submittedCustomOrder.name}
                </h2>
                <p className="text-sm leading-relaxed text-[#CFC3B2]">
                  Your custom-order specification has been recorded. Below is a preview of the confirmation summary sent from <span className="text-[#F2EAE0]">{settings.contactEmail}</span> to <span className="text-[#F2EAE0]">{submittedCustomOrder.email}</span>.
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 py-6 border-y border-[#342B22] text-sm">
                  <div>
                    <dt className="text-xs text-[#B8AA98]">Piece Type</dt>
                    <dd className="mt-0.5 text-[#F2EAE0]">{submittedCustomOrder.pieceType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#B8AA98]">Dimensions</dt>
                    <dd className="mt-0.5 text-[#F2EAE0] font-mono tabular-nums">
                      {submittedCustomOrder.length || '—'} × {submittedCustomOrder.width || '—'} × {submittedCustomOrder.thickness || '—'} {submittedCustomOrder.unitSystem}
                    </dd>
                  </div>
                  {submittedCustomOrder.woodTypes.length > 0 && (
                    <div>
                      <dt className="text-xs text-[#B8AA98]">Wood Types</dt>
                      <dd className="mt-0.5 text-[#F2EAE0]">
                        {submittedCustomOrder.woodTypes.join(', ')}
                      </dd>
                    </div>
                  )}
                  {submittedCustomOrder.metalTypes.length > 0 && (
                    <div>
                      <dt className="text-xs text-[#B8AA98]">Metal Types</dt>
                      <dd className="mt-0.5 text-[#F2EAE0]">
                        {submittedCustomOrder.metalTypes.join(', ')}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-xs text-[#B8AA98]">Finish &amp; Handle</dt>
                    <dd className="mt-0.5 text-[#F2EAE0]">
                      {submittedCustomOrder.finishStyle} · {submittedCustomOrder.handleStyle}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#B8AA98]">Estimated Budget</dt>
                    <dd className="mt-0.5 text-[#F2EAE0] font-mono tabular-nums">
                      {submittedCustomOrder.budgetRange}
                    </dd>
                  </div>
                  {submittedCustomOrder.engravingText && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#B8AA98]">Engraving / Rune Mark</dt>
                      <dd className="mt-0.5 font-display text-[#DDA052]">
                        {submittedCustomOrder.engravingText}
                      </dd>
                    </div>
                  )}
                </dl>

                {submittedCustomOrder.referenceImages.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs text-[#B8AA98]">
                      Attached Reference Images ({submittedCustomOrder.referenceImages.length})
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {submittedCustomOrder.referenceImages.map((img) => (
                        <div key={img.id} className="border border-[#342B22] overflow-hidden bg-[#110E0B]">
                          <img
                            src={img.dataUrl}
                            alt={img.name}
                            className="w-full aspect-square object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={resetCustomForm}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm transition-colors cursor-pointer"
                >
                  Submit Another Custom Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleCustomSubmit} className="space-y-10" noValidate>
                {/* 1. Contact Details */}
                <fieldset className="space-y-5 pb-8 border-b border-[#2C241D]">
                  <legend className="font-display text-xl text-[#F2EAE0] pb-2">
                    01. Your Details
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Full Name *
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Mercer"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/50 rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Email Address *
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/50 rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Phone (optional)
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(555) 234-5678"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/50 rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Target Date / Event (optional)
                      </span>
                      <input
                        type="date"
                        value={desiredDate}
                        onChange={(e) => setDesiredDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>
                  </div>
                </fieldset>

                {/* 2. Piece & Dimensions */}
                <fieldset className="space-y-5 pb-8 border-b border-[#2C241D]">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
                    <legend className="font-display text-xl text-[#F2EAE0]">
                      02. Piece &amp; Dimensions
                    </legend>
                    <div className="flex items-center gap-1 p-0.5 bg-[#181410] border border-[#342B22] rounded-sm">
                      <button
                        type="button"
                        onClick={() => setUnitSystem('in')}
                        className={`px-3 py-1 text-xs font-mono rounded-sm cursor-pointer transition-colors ${
                          unitSystem === 'in'
                            ? 'bg-[#C98A3C] text-[#14100C] font-semibold'
                            : 'text-[#B8AA98] hover:text-[#F2EAE0]'
                        }`}
                      >
                        Inches
                      </button>
                      <button
                        type="button"
                        onClick={() => setUnitSystem('cm')}
                        className={`px-3 py-1 text-xs font-mono rounded-sm cursor-pointer transition-colors ${
                          unitSystem === 'cm'
                            ? 'bg-[#C98A3C] text-[#14100C] font-semibold'
                            : 'text-[#B8AA98] hover:text-[#F2EAE0]'
                        }`}
                      >
                        cm
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block space-y-1.5 sm:col-span-2">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Piece Type
                      </span>
                      <select
                        value={pieceType}
                        onChange={(e) => setPieceType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px] cursor-pointer"
                      >
                        {PIECE_TYPE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Overall Length ({unitSystem})
                      </span>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        value={lengthVal}
                        onChange={(e) => setLengthVal(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Width / Bowl Diameter ({unitSystem})
                      </span>
                      <input
                        type="number"
                        step="0.125"
                        min="0"
                        value={widthVal}
                        onChange={(e) => setWidthVal(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Thickness / Handle Profile ({unitSystem})
                      </span>
                      <input
                        type="number"
                        step="0.0625"
                        min="0"
                        value={thicknessVal}
                        onChange={(e) => setThicknessVal(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Estimated Budget Range
                      </span>
                      <select
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px] cursor-pointer"
                      >
                        <option value="$75–$150">$75–$150</option>
                        <option value="$150–$300">$150–$300</option>
                        <option value="$300–$600">$300–$600</option>
                        <option value="$600+">$600+</option>
                        <option value="Unsure / Quote Needed">Unsure / Quote Needed</option>
                      </select>
                    </label>
                  </div>
                </fieldset>

                {/* 3. Wood & Metal Types */}
                <fieldset className="space-y-6 pb-8 border-b border-[#2C241D]">
                  <legend className="font-display text-xl text-[#F2EAE0] pb-1">
                    03. Wood &amp; Metal Materials
                  </legend>

                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'combined', label: 'Combined Metal & Wood' },
                      { id: 'metal', label: 'Forged Metal Only' },
                      { id: 'wood', label: 'Carved Wood Only' },
                    ].map((opt) => {
                      const active = materialCategory === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setMaterialCategory(opt.id as 'metal' | 'wood' | 'combined')
                          }
                          className={`px-4 py-2 text-xs font-medium border rounded-sm transition-colors cursor-pointer min-h-[38px] ${
                            active
                              ? 'border-[#C98A3C] bg-[#C98A3C]/15 text-[#F2EAE0]'
                              : 'border-[#342B22] bg-[#181410] text-[#B8AA98] hover:text-[#F2EAE0]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {(materialCategory === 'wood' || materialCategory === 'combined') && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium text-[#CFC3B2]">
                        Preferred Wood Types (select one or more)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {WOOD_TYPE_OPTIONS.map((wood) => {
                          const selected = selectedWoods.includes(wood);
                          return (
                            <button
                              key={wood}
                              type="button"
                              aria-pressed={selected}
                              onClick={() =>
                                toggleSelection(wood, selectedWoods, setSelectedWoods)
                              }
                              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs text-left border rounded-sm transition-colors cursor-pointer min-h-[40px] ${
                                selected
                                  ? 'border-[#C98A3C] bg-[#261D14] text-[#F2EAE0]'
                                  : 'border-[#2E261F] bg-[#16120E] text-[#B8AA98] hover:border-[#4B3D30] hover:text-[#F2EAE0]'
                              }`}
                            >
                              <span className="truncate">{wood}</span>
                              {selected && (
                                <Check className="w-3.5 h-3.5 text-[#DDA052] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(materialCategory === 'metal' || materialCategory === 'combined') && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium text-[#CFC3B2]">
                        Preferred Metal Types (select one or more)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {METAL_TYPE_OPTIONS.map((metal) => {
                          const selected = selectedMetals.includes(metal);
                          return (
                            <button
                              key={metal}
                              type="button"
                              aria-pressed={selected}
                              onClick={() =>
                                toggleSelection(metal, selectedMetals, setSelectedMetals)
                              }
                              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs text-left border rounded-sm transition-colors cursor-pointer min-h-[40px] ${
                                selected
                                  ? 'border-[#C98A3C] bg-[#261D14] text-[#F2EAE0]'
                                  : 'border-[#2E261F] bg-[#16120E] text-[#B8AA98] hover:border-[#4B3D30] hover:text-[#F2EAE0]'
                              }`}
                            >
                              <span className="truncate">{metal}</span>
                              {selected && (
                                <Check className="w-3.5 h-3.5 text-[#DDA052] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Surface Finish
                      </span>
                      <select
                        value={finishStyle}
                        onChange={(e) => setFinishStyle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px] cursor-pointer"
                      >
                        <option>Oil-Blackened &amp; Beeswax</option>
                        <option>Satin Tung Oil (Hardwood)</option>
                        <option>Scorched / Shou Sugi Ban Char</option>
                        <option>Brut de Forge &amp; Satin Bevel</option>
                      </select>
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Handle Style
                      </span>
                      <select
                        value={handleStyle}
                        onChange={(e) => setHandleStyle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px] cursor-pointer"
                      >
                        <option>Twisted Forged Stem</option>
                        <option>Riveted Hardwood Scales</option>
                        <option>Octagonal Carved Grip</option>
                        <option>Forged Hanging Loop</option>
                        <option>Maker&apos;s Recommendation</option>
                      </select>
                    </label>
                  </div>

                  <div className="space-y-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#CFC3B2]">
                        Optional Initials or Rune Engraving
                      </span>
                      <input
                        type="text"
                        maxLength={24}
                        value={engravingText}
                        onChange={(e) => setEngravingText(e.target.value)}
                        placeholder="e.g., C.R. or ᛟ ᚹ ᚠ"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/50 rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                      />
                    </label>
                    {engravingText.trim() && (
                      <div className="px-4 py-2.5 border border-[#342B22] bg-[#14100C] flex items-center justify-between text-xs">
                        <span className="text-[#B8AA98]">Stamped mark preview</span>
                        <span className="font-display text-base tracking-[0.2em] text-[#DDA052]">
                          {engravingText}
                        </span>
                      </div>
                    )}
                  </div>
                </fieldset>

                {/* 4. Reference Images & Project Notes */}
                <fieldset className="space-y-5">
                  <legend className="font-display text-xl text-[#F2EAE0] pb-1">
                    04. Reference Images &amp; Notes
                  </legend>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      processFiles(e.dataTransfer.files);
                    }}
                    className={`border border-dashed p-6 sm:p-8 text-center transition-colors ${
                      isDragging
                        ? 'border-[#C98A3C] bg-[#C98A3C]/10'
                        : 'border-[#493D31] bg-[#16110D]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        processFiles(e.target.files);
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                    <Upload className="w-6 h-6 mx-auto text-[#C98A3C]" aria-hidden="true" />
                    <p className="mt-3 text-sm text-[#F2EAE0]">
                      Drag &amp; drop sketches, kitchen photos, or inspiration images
                    </p>
                    <p className="mt-1 text-xs text-[#B8AA98]">
                      Up to {MAX_IMAGES} images (JPG, PNG, WebP · max 2 MB each)
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 px-4 py-2 text-xs font-semibold border border-[#C98A3C]/70 text-[#DDA052] hover:bg-[#C98A3C] hover:text-[#14100C] transition-colors rounded-sm cursor-pointer min-h-[38px]"
                    >
                      Choose Reference Images
                    </button>
                  </div>

                  {uploadError && (
                    <p role="alert" className="text-xs text-[#E88A6B]">
                      {uploadError}
                    </p>
                  )}

                  {referenceImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {referenceImages.map((img) => (
                        <div
                          key={img.id}
                          className="border border-[#342B22] bg-[#181410] overflow-hidden flex flex-col"
                        >
                          <img
                            src={img.dataUrl}
                            alt={img.name}
                            className="w-full aspect-square object-cover"
                          />
                          <div className="p-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] text-[#F2EAE0] truncate">
                                {img.name}
                              </p>
                              <p className="text-[10px] font-mono text-[#B8AA98] tabular-nums">
                                {formatFileSize(img.size)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeReferenceImage(img.id)}
                              aria-label={`Remove ${img.name}`}
                              className="p-1.5 text-[#B8AA98] hover:text-[#E88A6B] transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CFC3B2]">
                      Project Description &amp; Ergonomic Notes *
                    </span>
                    <textarea
                      rows={5}
                      required
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Describe how you plan to use the piece (cast iron, Dutch oven, hearth grilling, left- or right-handed bevel, matching an existing board, etc.)..."
                      className="w-full px-3.5 py-3 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/50 rounded-sm focus:border-[#C98A3C] leading-relaxed"
                    />
                  </label>
                </fieldset>

                {formError && (
                  <p role="alert" className="text-sm text-[#E88A6B]">
                    {formError}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    className="px-7 py-3.5 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] transition-colors rounded-sm cursor-pointer min-h-[44px]"
                  >
                    Submit Custom Request
                  </button>
                  <span className="text-xs text-[#B8AA98]">
                    Typical reply within 1–2 business days.
                  </span>
                </div>
              </form>
            )
          ) : submittedInquiry ? (
            <div className="border border-[#C98A3C]/45 bg-[#181410] p-8 space-y-4 animate-settle">
              <p className="font-mono text-xs text-[#DDA052]">
                Message {submittedInquiry.id} Sent
              </p>
              <h2 className="font-display text-2xl text-[#F2EAE0]">
                Thanks for reaching out, {submittedInquiry.name}
              </h2>
              <p className="text-sm text-[#CFC3B2]">
                Curtis will reply to {submittedInquiry.email} regarding &ldquo;{submittedInquiry.subject}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedInquiry(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#C98A3C] text-[#14100C] rounded-sm cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleGeneralSubmit} className="space-y-5" noValidate>
              <h2 className="font-display text-xl text-[#F2EAE0] pb-2">
                Send a General Inquiry
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#CFC3B2]">Name *</span>
                  <input
                    type="text"
                    required
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#CFC3B2]">Email *</span>
                  <input
                    type="email"
                    required
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                  />
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#CFC3B2]">Subject</span>
                <input
                  type="text"
                  value={inqSubject}
                  onChange={(e) => setInqSubject(e.target.value)}
                  placeholder="Care question, wholesale inquiry, shipping..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/50 rounded-sm focus:border-[#C98A3C] min-h-[42px]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#CFC3B2]">Message *</span>
                <textarea
                  rows={6}
                  required
                  value={inqMessage}
                  onChange={(e) => setInqMessage(e.target.value)}
                  className="w-full px-3.5 py-3 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] leading-relaxed"
                />
              </label>
              {inqError && (
                <p role="alert" className="text-sm text-[#E88A6B]">
                  {inqError}
                </p>
              )}
              <button
                type="submit"
                className="px-6 py-3 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm cursor-pointer min-h-[44px]"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        {/* Side Workshop Info Column */}
        <aside className="lg:col-span-4 charred-grain-panel border border-[#2C241D] p-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.16em] text-[#C98A3C]">
              Workshop Notes
            </p>
            <h2 className="font-display text-xl text-[#F2EAE0]">
              Before You Commission
            </h2>
          </div>

          <div className="space-y-4 text-sm text-[#B8AA98] leading-relaxed divide-y divide-[#2B231C]">
            <div className="pt-1">
              <p className="font-semibold text-[#F2EAE0]">Lead Times</p>
              <p className="mt-1">{settings.leadTimeNote}</p>
            </div>
            <div className="pt-4">
              <p className="font-semibold text-[#F2EAE0]">Direct Email</p>
              <p className="mt-1 font-mono text-xs text-[#DDA052]">{settings.contactEmail}</p>
            </div>
            <div className="pt-4">
              <p className="font-semibold text-[#F2EAE0]">Shipping &amp; Pickup</p>
              <p className="mt-1">
                Standard flat rate ${settings.standardShipping.toFixed(2)} (free over ${settings.freeShippingThreshold.toFixed(0)}).{' '}
                {settings.allowLocalPickup ? 'Local workshop pickup is also available at checkout.' : ''}
              </p>
            </div>
            <div className="pt-4">
              <p className="font-semibold text-[#F2EAE0]">Reference Photos</p>
              <p className="mt-1">
                Sketches on graph paper, measurements beside your favorite pan, or wood tone photos help Curtis quote accurately.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
