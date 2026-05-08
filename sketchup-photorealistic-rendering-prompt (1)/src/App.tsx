import { useState, useCallback, useRef } from 'react';
import { generatePrompt, type PromptConfig } from './utils/promptGenerator';
import Logo from './components/Logo';

// ─── Types ───
interface ImagePreview {
  name: string;
  url: string;
}

// ─── Reusable Components ───

function SectionHeader({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-7 h-7 rounded bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
        {number}
      </div>
      <h2 className="text-sm font-bold tracking-widest uppercase text-blue-900">{title}</h2>
      <div className="flex-1 h-px bg-blue-200" />
    </div>
  );
}

function OptionButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-2 text-xs font-medium rounded border transition-all duration-150 cursor-pointer ${
        selected
          ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200'
          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400 hover:text-blue-700'
      }`}
    >
      {label}
    </button>
  );
}

function ImageUploadBox({
  label,
  subtitle,
  image,
  onUpload,
  onRemove,
}: {
  label: string;
  subtitle: string;
  image: ImagePreview | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        onUpload(file);
      }
    },
    [onUpload]
  );

  return (
    <div className="flex-1">
      <p className="text-xs font-semibold text-slate-700 mb-1">{label}</p>
      <p className="text-[10px] text-slate-400 mb-2">{subtitle}</p>
      {image ? (
        <div className="relative border border-blue-200 rounded-lg overflow-hidden bg-blue-50/30">
          <img
            src={image.url}
            alt={image.name}
            className="w-full h-40 object-cover"
          />
          <div className="flex items-center justify-between px-3 py-2 bg-white border-t border-blue-100">
            <span className="text-[10px] text-slate-500 truncate max-w-[160px]">{image.name}</span>
            <button
              type="button"
              onClick={() => {
                onRemove();
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="text-[10px] text-red-500 hover:text-red-700 font-medium cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-slate-200 rounded-lg h-40 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all"
        >
          <svg className="w-8 h-8 text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          <p className="text-[10px] text-slate-400">Click or drag image here</p>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
        }}
      />
    </div>
  );
}

function TextArea({
  label,
  placeholder,
  value,
  onChange,
  rows = 2,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1 block">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none bg-white text-slate-700 placeholder:text-slate-300"
      />
    </div>
  );
}

// ─── Feature Card ───
function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
      <h3 className="text-sm font-bold text-slate-900 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}

// ─── Main App ───
export default function App() {
  // ─── Scroll to tool ───
  const toolRef = useRef<HTMLDivElement>(null);
  const scrollToTool = () => toolRef.current?.scrollIntoView({ behavior: 'smooth' });

  // Images
  const [modelImage, setModelImage] = useState<ImagePreview | null>(null);
  const [referenceImage, setReferenceImage] = useState<ImagePreview | null>(null);

  // Project
  const [projectType, setProjectType] = useState('House');
  const [customProjectType, setCustomProjectType] = useState('');
  const [viewType, setViewType] = useState('Exterior Only');

  // Exterior
  const [exteriorView, setExteriorView] = useState('Front Elevation');
  const [customExteriorView, setCustomExteriorView] = useState('');
  const [hasDriveway, setHasDriveway] = useState(true);
  const [hasGarden, setHasGarden] = useState(true);
  const [exteriorTimeOfDay, setExteriorTimeOfDay] = useState('Afternoon');
  const [customExteriorTimeOfDay, setCustomExteriorTimeOfDay] = useState('');

  // Lighting Control (3 parameters max)
  const [lightDirection, setLightDirection] = useState('Front Light');
  const [customLightDirection, setCustomLightDirection] = useState('');
  const [shadowSoftness, setShadowSoftness] = useState('Soft');
  const [ambientFill, setAmbientFill] = useState('Balanced');

  // Interior
  const [interiorRoom, setInteriorRoom] = useState('Living Room');
  const [customInteriorRoom, setCustomInteriorRoom] = useState('');
  const [lightTemperature, setLightTemperature] = useState(3000);
  const [timeOfDay, setTimeOfDay] = useState('Afternoon');
  const [customTimeOfDay, setCustomTimeOfDay] = useState('');

  // Location
  const [locationClimate, setLocationClimate] = useState('All India (Generic Warm)');
  const [customLocation, setCustomLocation] = useState('');

  // Compound wall
  const [compoundWall, setCompoundWall] = useState('Present in Input — Keep Exactly');
  const [customCompoundWall, setCustomCompoundWall] = useState('');

  // Reference analysis
  const [refMaterials, setRefMaterials] = useState('');
  const [refColors, setRefColors] = useState('');
  const [refLighting, setRefLighting] = useState('');
  const [refWeather, setRefWeather] = useState('');
  const [refCameraAngle, setRefCameraAngle] = useState('');
  const [refVegetation, setRefVegetation] = useState('');
  const [refArchStyle, setRefArchStyle] = useState('');

  // Additional
  const [customInstructions, setCustomInstructions] = useState('');
  const [stylePreset, setStylePreset] = useState('None');
  const [customStylePreset, setCustomStylePreset] = useState('');

  // Output
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [copied, setCopied] = useState(false);

  const outputRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = useCallback(
    (file: File, setter: React.Dispatch<React.SetStateAction<ImagePreview | null>>) => {
      const url = URL.createObjectURL(file);
      setter({ name: file.name, url });
    },
    []
  );

  const handleGenerate = useCallback(() => {
    const config: PromptConfig = {
      modelImageName: modelImage?.name || '',
      referenceImageName: referenceImage?.name || '',
      projectType,
      customProjectType,
      viewType,
      exteriorView,
      customExteriorView,
      hasDriveway,
      hasGarden,
      interiorRoom,
      customInteriorRoom,
      lightTemperature,
      timeOfDay,
      customTimeOfDay,
      locationClimate,
      customLocation,
      compoundWall,
      customCompoundWall,
      refMaterials,
      refColors,
      refLighting,
      refWeather,
      refCameraAngle,
      refVegetation,
      refArchStyle,
      customInstructions,
      stylePreset,
      customStylePreset,
      exteriorTimeOfDay,
      customExteriorTimeOfDay,
      lightDirection,
      customLightDirection,
      shadowSoftness,
      ambientFill,
    };
    const prompt = generatePrompt(config);
    setGeneratedPrompt(prompt);
    setCopied(false);
    setTimeout(() => {
      outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, [
    modelImage, referenceImage, projectType, customProjectType, viewType,
    exteriorView, customExteriorView, hasDriveway, hasGarden,
    exteriorTimeOfDay, customExteriorTimeOfDay,
    lightDirection, customLightDirection, shadowSoftness, ambientFill,
    interiorRoom, customInteriorRoom, lightTemperature, timeOfDay, customTimeOfDay,
    locationClimate, customLocation, compoundWall, customCompoundWall,
    refMaterials, refColors, refLighting, refWeather, refCameraAngle, refVegetation, refArchStyle,
    customInstructions, stylePreset, customStylePreset,
  ]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = generatedPrompt;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }, [generatedPrompt]);

  const handleReset = useCallback(() => {
    setModelImage(null);
    setReferenceImage(null);
    setProjectType('House');
    setCustomProjectType('');
    setViewType('Exterior Only');
    setExteriorView('Front Elevation');
    setCustomExteriorView('');
    setHasDriveway(true);
    setHasGarden(true);
    setExteriorTimeOfDay('Afternoon');
    setCustomExteriorTimeOfDay('');
    setLightDirection('Front Light');
    setCustomLightDirection('');
    setShadowSoftness('Soft');
    setAmbientFill('Balanced');
    setInteriorRoom('Living Room');
    setCustomInteriorRoom('');
    setLightTemperature(3000);
    setTimeOfDay('Afternoon');
    setCustomTimeOfDay('');
    setLocationClimate('All India (Generic Warm)');
    setCustomLocation('');
    setCompoundWall('Present in Input — Keep Exactly');
    setCustomCompoundWall('');
    setRefMaterials('');
    setRefColors('');
    setRefLighting('');
    setRefWeather('');
    setRefCameraAngle('');
    setRefVegetation('');
    setRefArchStyle('');
    setCustomInstructions('');
    setStylePreset('None');
    setCustomStylePreset('');
    setGeneratedPrompt('');
    setCopied(false);
  }, []);

  const showExterior = viewType === 'Exterior Only' || viewType === 'Both Exterior & Interior';
  const showInterior = viewType === 'Interior Only' || viewType === 'Both Exterior & Interior';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* ═══════════════════════════════════════════════════════════════
          HEADER
      ═══════════════════════════════════════════════════════════════ */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo className="w-9 h-9 rounded-lg shadow-sm" />
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-none">Cattitude.X</h1>
              <p className="text-[10px] text-slate-400 mt-0.5">Architectural Prompt Terminal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 text-[10px] font-semibold text-slate-500 border border-slate-200 rounded-md hover:bg-slate-50 transition cursor-pointer"
            >
              RESET ALL
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              className="px-4 py-1.5 text-[10px] font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition shadow-sm shadow-blue-200 cursor-pointer"
            >
              GENERATE PROMPT
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION — Sellable landing feel
      ═══════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-col items-center text-center">
            <Logo className="w-16 h-16 rounded-2xl shadow-lg mb-5" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
              Prompt Terminal
            </h2>
            <p className="text-sm text-slate-500 max-w-xl leading-relaxed mb-6">
              Cattitude.X is a professional prompt terminal that converts your 3D model screenshots 
              into cinematic, photorealistic architectural photographs. Select your settings, 
              upload your reference images, and generate a production-ready AI prompt in seconds.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={scrollToTool}
                className="px-6 py-2.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200 cursor-pointer"
              >
                START GENERATING
              </button>
              <a
                href="#how-it-works"
                className="px-6 py-2.5 text-xs font-bold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition cursor-pointer"
              >
                HOW IT WORKS
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FEATURES GRID
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FeatureCard
            title="Consistent Visual DNA"
            desc="Every render locks the same sky, lighting, color grade, and atmosphere. No drift between outputs."
          />
          <FeatureCard
            title="All India & Global Support"
            desc="Built-in presets for every Indian region plus full custom location input. Works worldwide."
          />
          <FeatureCard
            title="Reference Image Analysis"
            desc="Study your reference photo and embed its exact materials, colors, and lighting into the prompt."
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOW IT WORKS
      ═══════════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="bg-white border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="text-center mb-8">
            <h3 className="text-lg font-bold text-slate-900">How It Works</h3>
            <p className="text-xs text-slate-400 mt-1">Three simple steps to a production-ready prompt</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 text-sm font-bold flex items-center justify-center mx-auto mb-3">1</div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Upload Your Images</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Drop your SketchUp model screenshot and a reference image for materials and mood.</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 text-sm font-bold flex items-center justify-center mx-auto mb-3">2</div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Configure Settings</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Pick project type, view angle, location, lighting, and analyze your reference image.</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 text-sm font-bold flex items-center justify-center mx-auto mb-3">3</div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Copy & Paste Prompt</h4>
              <p className="text-xs text-slate-500 leading-relaxed">One click copies the full cinematic prompt. Paste into Midjourney, Stable Diffusion, or DALL-E.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          THE TOOL — Prompt Generator
      ═══════════════════════════════════════════════════════════════ */}
      <div ref={toolRef} className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">

        <div className="text-center mb-2">
          <h3 className="text-lg font-bold text-slate-900">Prompt Generator</h3>
          <p className="text-xs text-slate-400 mt-1">Fill in your project details below and generate your prompt</p>
        </div>

        {/* ─── SECTION 1: Image Upload ─── */}
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <SectionHeader number="1" title="Upload Images" />
          <div className="flex gap-4 flex-col sm:flex-row">
            <ImageUploadBox
              label="Model Image (SketchUp Screenshot)"
              subtitle="Upload your 3D model screenshot"
              image={modelImage}
              onUpload={(f) => handleImageUpload(f, setModelImage)}
              onRemove={() => setModelImage(null)}
            />
            <ImageUploadBox
              label="Reference Image"
              subtitle="Upload reference for materials, lighting, mood"
              image={referenceImage}
              onUpload={(f) => handleImageUpload(f, setReferenceImage)}
              onRemove={() => setReferenceImage(null)}
            />
          </div>
        </section>

        {/* ─── SECTION 2: Project Configuration ─── */}
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <SectionHeader number="2" title="Project Configuration" />
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Project Type</p>
              <div className="flex flex-wrap gap-2 mb-2">
                {[
                  'House', 'Villa', 'Resort', 'Apartment', 'Commercial',
                  'Office', 'Hospital', 'School', 'Restaurant', 'Cafe',
                  'Showroom', 'Warehouse', 'Custom'
                ].map((t) => (
                  <OptionButton key={t} label={t} selected={projectType === t} onClick={() => setProjectType(t)} />
                ))}
              </div>
              {projectType === 'Custom' && (
                <input
                  type="text"
                  value={customProjectType}
                  onChange={(e) => setCustomProjectType(e.target.value)}
                  placeholder="Type custom project type (e.g., Farmhouse, Heritage Museum, Tech Park...)"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                />
              )}
            </div>

            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">View Type</p>
              <div className="flex flex-wrap gap-2">
                {['Exterior Only', 'Interior Only', 'Both Exterior & Interior'].map((t) => (
                  <OptionButton key={t} label={t} selected={viewType === t} onClick={() => setViewType(t)} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 3: Exterior Options ─── */}
        {showExterior && (
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <SectionHeader number="3" title="Exterior Options" />
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Exterior View Angle</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {[
                    'Front Elevation', '3/4 View', 'Side View', 'Rear View',
                    'Aerial View', 'Street Perspective', 'Corner View', 'Entrance Focus', 'Custom'
                  ].map((t) => (
                    <OptionButton key={t} label={t} selected={exteriorView === t} onClick={() => setExteriorView(t)} />
                  ))}
                </div>
                {exteriorView === 'Custom' && (
                  <input
                    type="text"
                    value={customExteriorView}
                    onChange={(e) => setCustomExteriorView(e.target.value)}
                    placeholder="Type custom exterior view angle (e.g., Low angle looking up, Birds-eye focus on courtyard...)"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                )}
              </div>

              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasDriveway}
                    onChange={(e) => setHasDriveway(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs text-slate-600">Driveway Visible</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasGarden}
                    onChange={(e) => setHasGarden(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs text-slate-600">Garden / Landscape</span>
                </label>
              </div>

              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Exterior Time of Day</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {['Morning', 'Midday', 'Afternoon', 'Evening', 'Sunset', 'Night', 'Custom'].map((t) => (
                    <OptionButton key={t} label={t} selected={exteriorTimeOfDay === t} onClick={() => setExteriorTimeOfDay(t)} />
                  ))}
                </div>
                {exteriorTimeOfDay === 'Custom' && (
                  <input
                    type="text"
                    value={customExteriorTimeOfDay}
                    onChange={(e) => setCustomExteriorTimeOfDay(e.target.value)}
                    placeholder="Type custom time (e.g., Golden hour, Blue hour, Overcast noon...)"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                )}
              </div>

              <div className="border border-slate-100 rounded-lg p-4 bg-slate-50/50">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-3">Lighting Control</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Light Direction</p>
                    <div className="flex flex-wrap gap-2 mb-1">
                      {['Front Light', 'Side Light', 'Back Light', 'Top Light', 'Custom'].map((t) => (
                        <OptionButton key={t} label={t} selected={lightDirection === t} onClick={() => setLightDirection(t)} />
                      ))}
                    </div>
                    {lightDirection === 'Custom' && (
                      <input
                        type="text"
                        value={customLightDirection}
                        onChange={(e) => setCustomLightDirection(e.target.value)}
                        placeholder="e.g., 45 degree diagonal from left..."
                        className="w-full px-3 py-1.5 text-[10px] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white mt-1"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Shadow Softness</p>
                    <div className="flex flex-wrap gap-2">
                      {['Soft', 'Medium', 'Hard'].map((t) => (
                        <OptionButton key={t} label={t} selected={shadowSoftness === t} onClick={() => setShadowSoftness(t)} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Ambient Fill</p>
                    <div className="flex flex-wrap gap-2">
                      {['Low', 'Balanced', 'High'].map((t) => (
                        <OptionButton key={t} label={t} selected={ambientFill === t} onClick={() => setAmbientFill(t)} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ─── SECTION 4: Interior Options ─── */}
        {showInterior && (
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <SectionHeader number={showExterior ? '4' : '3'} title="Interior Options" />
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Room / Space Type</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {[
                    'Living Room', 'Bedroom', 'Master Bedroom', 'Kitchen', 'Bathroom',
                    'Dining Room', 'Home Office', 'Study Room', 'Lobby', 'Hall',
                    'Staircase', 'Balcony', 'Pooja Room', 'Walk-in Closet',
                    'Home Theater', 'Kids Room', 'Guest Room', 'Gym Room', 'Custom'
                  ].map((t) => (
                    <OptionButton key={t} label={t} selected={interiorRoom === t} onClick={() => setInteriorRoom(t)} />
                  ))}
                </div>
                {interiorRoom === 'Custom' && (
                  <input
                    type="text"
                    value={customInteriorRoom}
                    onChange={(e) => setCustomInteriorRoom(e.target.value)}
                    placeholder="Type custom interior room (e.g., Ayurvedic treatment room, Reception lounge, Mezzanine floor...)"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                )}
              </div>

              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Interior Light Temperature: <span className="text-blue-600 font-bold">{lightTemperature}K</span>
                  <span className="ml-2 text-slate-400 font-normal">
                    {lightTemperature <= 3000 ? '(Warm Amber)' : lightTemperature <= 4000 ? '(Neutral Warm)' : lightTemperature <= 5000 ? '(Cool White)' : '(Daylight)'}
                  </span>
                </p>
                <input
                  type="range"
                  min={2200}
                  max={6500}
                  step={100}
                  value={lightTemperature}
                  onChange={(e) => setLightTemperature(Number(e.target.value))}
                  className="w-full h-2 bg-gradient-to-r from-amber-400 via-yellow-200 to-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                  <span>2200K Candle</span>
                  <span>3000K Warm</span>
                  <span>4000K Neutral</span>
                  <span>5000K Cool</span>
                  <span>6500K Daylight</span>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Time of Day</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {['Morning', 'Midday', 'Afternoon', 'Evening', 'Night', 'Custom'].map((t) => (
                    <OptionButton key={t} label={t} selected={timeOfDay === t} onClick={() => setTimeOfDay(t)} />
                  ))}
                </div>
                {timeOfDay === 'Custom' && (
                  <input
                    type="text"
                    value={customTimeOfDay}
                    onChange={(e) => setCustomTimeOfDay(e.target.value)}
                    placeholder="Type custom time of day (e.g., Sunrise mist, Overcast twilight, High bright summer...)"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                )}
              </div>
            </div>
          </section>
        )}

        {/* ─── SECTION 5: Location & Context ─── */}
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <SectionHeader number={showExterior && showInterior ? '5' : showExterior || showInterior ? '4' : '3'} title="Location & Climate Context" />
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Select Regional Setting or Custom Location</p>
              <div className="flex flex-wrap gap-2 mb-2">
                {[
                  'All India (Generic Warm)',
                  'North Indian (Subtropical)',
                  'South Indian / Kerala (Coastal)',
                  'West Indian / Rajasthan (Desert)',
                  'Himalayan / Kashmir (Hill)',
                  'Central Indian (Deccan)',
                  'East Indian / Bengal (Humid)',
                  'Custom'
                ].map((t) => (
                  <OptionButton key={t} label={t} selected={locationClimate === t} onClick={() => setLocationClimate(t)} />
                ))}
              </div>
              {locationClimate === 'Custom' && (
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1 block">
                    Type Your Precise Custom Location
                  </label>
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder="e.g., Goa Coastal, Mumbai Urban, Gujarat Heritage, Bangalore Tech Suburb..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-slate-700"
                  />
                </div>
              )}
            </div>

            {showExterior && (
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Compound Wall / Boundary Treatment</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {[
                    'Present in Input — Keep Exactly',
                    'Not Present — Do Not Add',
                    'Add Compound Wall',
                    'Custom'
                  ].map((t) => (
                    <OptionButton key={t} label={t} selected={compoundWall === t} onClick={() => setCompoundWall(t)} />
                  ))}
                </div>
                {compoundWall === 'Custom' && (
                  <input
                    type="text"
                    value={customCompoundWall}
                    onChange={(e) => setCustomCompoundWall(e.target.value)}
                    placeholder="Describe custom boundary (e.g., Low natural stone plinth, decorative wrought iron grill fence, bamboo screen...)"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-slate-700"
                  />
                )}
              </div>
            )}
          </div>
        </section>

        {/* ─── SECTION 6: Reference Image Analysis ─── */}
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <SectionHeader number={showExterior && showInterior ? '6' : showExterior || showInterior ? '5' : '4'} title="Reference Image Analysis" />
          <p className="text-[10px] text-slate-500 mb-4 leading-relaxed">
            Study your reference image and detail its precise properties below. This ensures the generator embeds real descriptive instructions rather than just a vague "as per reference image" text.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextArea
              label="Materials & Textures"
              placeholder="e.g., Textured stucco plaster, polished red sandstone, teak wood framing, brushed steel railings..."
              value={refMaterials}
              onChange={setRefMaterials}
              rows={3}
            />
            <TextArea
              label="Color Palette"
              placeholder="e.g., Warm beige tones, burnt terracotta roof, earthy ochre highlights, matte charcoal window trims..."
              value={refColors}
              onChange={setRefColors}
              rows={3}
            />
            <TextArea
              label="Lighting Style"
              placeholder="e.g., Clear midday bright lighting, strong defined crisp shadows, vibrant contrast but controlled whites..."
              value={refLighting}
              onChange={setRefLighting}
              rows={2}
            />
            <TextArea
              label="Weather / Climate Mood"
              placeholder="e.g., Sunny and clear, minimal moisture haze, pure high-visibility atmosphere..."
              value={refWeather}
              onChange={setRefWeather}
              rows={2}
            />
            <TextArea
              label="Camera Angle & Perspective"
              placeholder="e.g., Direct front eye-level view, no wide-angle distortion, symmetrical approach..."
              value={refCameraAngle}
              onChange={setRefCameraAngle}
              rows={2}
            />
            <TextArea
              label="Vegetation & Surroundings"
              placeholder="e.g., Ashoka trees along the boundary, short lush lawn, decorative Indian flowering shrubs..."
              value={refVegetation}
              onChange={setRefVegetation}
              rows={2}
            />
            <div className="sm:col-span-2">
              <TextArea
                label="Architectural Style"
                placeholder="e.g., Modern Indian fusion, large jali screen facade elements, deep shaded verandas suited for intense sun..."
                value={refArchStyle}
                onChange={setRefArchStyle}
                rows={2}
              />
            </div>
          </div>
        </section>

        {/* ─── SECTION 7: Style & Additional ─── */}
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <SectionHeader number={showExterior && showInterior ? '7' : showExterior || showInterior ? '6' : '5'} title="Style Preset & Additional Instructions" />
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Style Preset</p>
              <div className="flex flex-wrap gap-2 mb-2">
                {[
                  'None', 'Luxury Premium', 'Natural Organic', 'Modern Minimal',
                  'Tropical Resort', 'Traditional Heritage', 'Contemporary Urban', 'Custom'
                ].map((t) => (
                  <OptionButton key={t} label={t} selected={stylePreset === t} onClick={() => setStylePreset(t)} />
                ))}
              </div>
              {stylePreset === 'Custom' && (
                <input
                  type="text"
                  value={customStylePreset}
                  onChange={(e) => setCustomStylePreset(e.target.value)}
                  placeholder="Describe custom style preset (e.g., Ultra-sleek industrial with exposed concrete and green creeping ivy...)"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                />
              )}
            </div>

            <TextArea
              label="Custom Instructions (Optional)"
              placeholder="Any additional instructions. e.g., Show a premium Indian SUV parked outside, add soft decorative warm evening lights along the garden pathway..."
              value={customInstructions}
              onChange={setCustomInstructions}
              rows={3}
            />
          </div>
        </section>

        {/* ─── GENERATE BUTTON (Large) ─── */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleGenerate}
            className="px-10 py-3 text-sm font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200 cursor-pointer tracking-wide"
          >
            GENERATE PROMPT
          </button>
        </div>

        {/* ─── SECTION: Output ─── */}
        {generatedPrompt && (
          <section ref={outputRef} className="bg-white rounded-xl border border-blue-200 p-5 shadow-sm shadow-blue-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded bg-green-600 text-white text-xs font-bold flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <h2 className="text-sm font-bold tracking-widest uppercase text-green-800">Generated Prompt</h2>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className={`px-4 py-1.5 text-[10px] font-bold rounded-md transition cursor-pointer ${
                  copied
                    ? 'bg-green-100 text-green-700 border border-green-200'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-200'
                }`}
              >
                {copied ? 'COPIED TO CLIPBOARD' : 'COPY PROMPT'}
              </button>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <pre className="text-[11px] leading-relaxed text-slate-800 whitespace-pre-wrap font-mono break-words">
                {generatedPrompt}
              </pre>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500">
              <svg className="w-3 h-3 text-blue-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                Paste this prompt into Midjourney, Stable Diffusion, or any AI tool alongside your uploaded model image & reference images.
              </span>
            </div>
          </section>
        )}

      </div>

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════ */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Logo className="w-8 h-8 rounded-lg" />
              <div>
                <p className="text-sm font-bold text-slate-900">Cattitude.X</p>
                <p className="text-[10px] text-slate-400">Architectural Prompt Terminal</p>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 text-center sm:text-right">
              Built for architects, designers, and visualization professionals.<br />
              Full support for all Indian regions and global climates.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
