export interface PromptConfig {
  // Images
  modelImageName: string;
  referenceImageName: string;

  // Project
  projectType: string;
  customProjectType: string;
  viewType: string;

  // Exterior
  exteriorView: string;
  customExteriorView: string;
  hasDriveway: boolean;
  hasGarden: boolean;
  exteriorTimeOfDay: string;
  customExteriorTimeOfDay: string;

  // Lighting Control (3 parameters)
  lightDirection: string;
  customLightDirection: string;
  shadowSoftness: string;
  ambientFill: string;

  // Interior
  interiorRoom: string;
  customInteriorRoom: string;
  lightTemperature: number;
  timeOfDay: string;
  customTimeOfDay: string;

  // Location
  locationClimate: string;
  customLocation: string;

  // Compound wall
  compoundWall: string;
  customCompoundWall: string;

  // Reference image analysis
  refMaterials: string;
  refColors: string;
  refLighting: string;
  refWeather: string;
  refCameraAngle: string;
  refVegetation: string;
  refArchStyle: string;

  // Additional
  customInstructions: string;
  stylePreset: string;
  customStylePreset: string;
}

export function generatePrompt(config: PromptConfig): string {
  const sections: string[] = [];

  // Resolve active selections
  const finalProjectType = config.projectType === 'Custom' ? (config.customProjectType.trim() || 'Building') : config.projectType;
  const finalExteriorView = config.exteriorView === 'Custom' ? (config.customExteriorView.trim() || 'Perspective View') : config.exteriorView;
  const finalInteriorRoom = config.interiorRoom === 'Custom' ? (config.customInteriorRoom.trim() || 'Interior Space') : config.interiorRoom;
  const finalTimeOfDay = config.timeOfDay === 'Custom' ? (config.customTimeOfDay.trim() || 'Daytime') : config.timeOfDay;
  const finalLocation = config.locationClimate === 'Custom' ? (config.customLocation.trim() || 'Indian context') : config.locationClimate;
  const finalCompoundWall = config.compoundWall === 'Custom' ? (config.customCompoundWall.trim() || 'Boundary wall as appropriate') : config.compoundWall;
  const finalStylePreset = config.stylePreset === 'Custom' ? (config.customStylePreset.trim() || 'Photorealistic') : config.stylePreset;
  const finalExteriorTimeOfDay = config.exteriorTimeOfDay === 'Custom' ? (config.customExteriorTimeOfDay.trim() || 'Daytime') : config.exteriorTimeOfDay;
  const finalLightDirection = config.lightDirection === 'Custom' ? (config.customLightDirection.trim() || 'Natural light') : config.lightDirection;

  // ─── HEADER ───
  sections.push(`Convert the provided SketchUp model screenshot into a highly photorealistic architectural photograph that looks identical in style, color grading, lighting, background, sky, and foreground every single time this prompt is used.`);

  // ─── CONSISTENCY LOCK ───
  sections.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONSISTENCY LOCK — APPLY TO EVERY RENDER (NON-NEGOTIABLE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Every output must share the same fixed visual DNA regardless of input angle:`);

  // Sky based on resolved location
  const skyTime = config.viewType === 'Interior Only' ? finalTimeOfDay : finalExteriorTimeOfDay;
  const locLower = finalLocation.toLowerCase();
  if (locLower.includes('kerala') || locLower.includes('south indian') || locLower.includes('coastal') || locLower.includes('tropical')) {
    sections.push(`  - Sky:            Soft ${finalLocation} ${skyTime.toLowerCase()} sky — pale warm blue, light haze,
                    gentle high clouds. Never pure white, never overcast grey.`);
  } else if (locLower.includes('north indian') || locLower.includes('delhi') || locLower.includes('punjab')) {
    sections.push(`  - Sky:            Soft ${finalLocation} ${skyTime.toLowerCase()} sky — clear natural blue with mild regional atmospheric depth,
                    gentle light dispersion. Never pure white, never flat grey.`);
  } else if (locLower.includes('desert') || locLower.includes('rajasthan')) {
    sections.push(`  - Sky:            Soft ${finalLocation} ${skyTime.toLowerCase()} sky — clear warm amber-blue gradient,
                    dry atmosphere, minimal cloud cover. Never pure white, never overcast grey.`);
  } else if (locLower.includes('hill') || locLower.includes('himalayan') || locLower.includes('kashmir')) {
    sections.push(`  - Sky:            Crisp ${finalLocation} ${skyTime.toLowerCase()} sky — deep clear azure blue,
                    excellent atmospheric clarity, pure high-altitude natural lighting.`);
  } else {
    sections.push(`  - Sky:            Soft ${finalLocation} ${skyTime.toLowerCase()} sky — natural balanced blue tones,
                    gentle high clouds, realistic atmospheric depth appropriate to the region. Never pure white.`);
  }

  sections.push(`  - Color grade:    Slightly warm overall tone. Soft natural whites (not bright).
                    Rich but controlled greens. Slightly muted cinematic palette.
                    Soft contrast — no harsh blacks, no HDR.`);

  // Lighting based on time of day
  const lightingMap: Record<string, string> = {
    'Morning': 'Warm morning sun (8-10 AM feel). Soft golden light from the east. Gentle shadows.',
    'Midday': 'Bright overhead sun (12-1 PM feel). Defined shadows. High clarity.',
    'Afternoon': 'Warm late-afternoon sun (4-5 PM feel). Soft shadows. Gentle highlights. Balanced exposure.',
    'Evening': 'Warm golden-hour sun (5:30-6:30 PM feel). Long soft shadows. Rich warm tones.',
    'Sunset': 'Rich sunset lighting (6-6:45 PM feel). Deep warm orange-amber tones. Long dramatic shadows. Silhouette potential.',
    'Night': 'Cool ambient moonlight with warm interior glow. Soft artificial lighting. Deep blue sky.',
  };
  
  const activeTimeOfDay = config.viewType === 'Exterior Only' ? finalExteriorTimeOfDay : finalTimeOfDay;
  const resolvedLighting = lightingMap[activeTimeOfDay] || `Custom ${activeTimeOfDay} natural lighting condition. Balanced exposure, gentle highlights, soft realistic shadows.`;
  sections.push(`  - Lighting:       ${resolvedLighting}
                    No overprocessing.`);

  // Foreground
  if (config.viewType !== 'Interior Only') {
    sections.push(`  - Foreground:     ${finalLocation} contextual street/road — natural worn asphalt or paving surface, subtle imperfections,
                    realistic soil edges or appropriate curbs. Visible depth. Always present.`);
  }

  // Background vegetation
  if (config.viewType !== 'Interior Only') {
    if (config.refVegetation.trim()) {
      sections.push(`  - Background:     ${config.refVegetation.trim()}`);
    } else if (locLower.includes('kerala') || locLower.includes('south indian') || locLower.includes('coastal')) {
      sections.push(`  - Background:     ${finalLocation} residential vegetation — coconut trees, areca palms, dense layered greenery.
                    No exotic or artificial-looking landscaping.`);
    } else if (locLower.includes('north indian') || locLower.includes('central indian')) {
      sections.push(`  - Background:     ${finalLocation} regional vegetation — native Indian trees (neem, mango, local foliage),
                    layered residential shrubs. No exotic or unnatural landscaping.`);
    } else if (locLower.includes('desert') || locLower.includes('rajasthan')) {
      sections.push(`  - Background:     ${finalLocation} regional vegetation — arid-climate trees, minimal dense foliage,
                    indigenous shrubs suited to dry terrain.`);
    } else {
      sections.push(`  - Background:     ${finalLocation} regional vegetation — realistic native trees and layered greenery appropriate to the site context.
                    No exotic or artificial-looking landscaping.`);
    }
  }

  sections.push(`  - Atmosphere:     Soft atmospheric depth, mild lens falloff, slight warmth.
                    Feels like a professionally graded DSLR photograph.`);

  // ─── PROJECT TYPE ───
  sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PROJECT TYPE: ${finalProjectType.toUpperCase()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  if (config.viewType === 'Exterior Only' || config.viewType === 'Both Exterior & Interior') {
    sections.push(`
EXTERIOR VIEW: ${finalExteriorView.toUpperCase()}
  - Camera: natural 28-35mm lens, eye-level street view, slight depth falloff.
  - ${finalProjectType} sits comfortably in frame — not filling it. Breathing space around building.${config.hasDriveway ? '\n  - Driveway visible and rendered with realistic paving material.' : ''}${config.hasGarden ? '\n  - Garden/landscape areas rendered with region-appropriate vegetation.' : ''}
  - Exterior time: ${finalExteriorTimeOfDay}`);
  }

  // ─── LIGHTING CONTROL ───
  sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LIGHTING CONTROL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  - Light Direction:  ${finalLightDirection}
  - Shadow Softness:  ${config.shadowSoftness}
  - Ambient Fill:     ${config.ambientFill}`);

  if (config.viewType === 'Interior Only' || config.viewType === 'Both Exterior & Interior') {
    sections.push(`
INTERIOR VIEW: ${finalInteriorRoom.toUpperCase()}
  - Room: ${finalInteriorRoom}
  - Interior light temperature: ${config.lightTemperature}K — ${config.lightTemperature <= 3000 ? 'warm amber glow, cozy residential feel' : config.lightTemperature <= 4000 ? 'neutral warm white, balanced feel' : 'cool white, clean/bright feel'}
  - Subtle warm interior glow through windows: ${config.lightTemperature}K, soft and diffused.
  - Not dramatic — just enough to read as a lived-in space.
  - Interior materials and finishes rendered with photorealistic accuracy.`);
  }

  // ─── COMPOUND WALL ───
  if (config.viewType !== 'Interior Only') {
    sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
COMPOUND WALL — BOUNDARY TREATMENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    if (config.compoundWall === 'Present in Input — Keep Exactly') {
      sections.push(`The input image HAS a compound wall.
  - Keep EXACTLY that compound wall design. Do not redesign it.
  - Only enhance with realistic material finish, lighting, and shadow.`);
    } else if (config.compoundWall === 'Not Present — Do Not Add') {
      sections.push(`The input image has NO compound wall.
  - Do not add one. Leave the boundary natural.`);
    } else if (config.compoundWall === 'Add Compound Wall') {
      sections.push(`Add a compound wall appropriate to the ${finalProjectType} design style.
  - Match the architectural language of the building.
  - Realistic material finish with appropriate height and proportion.`);
    } else {
      sections.push(`Custom Compound Wall Instruction:
  - ${finalCompoundWall}`);
    }
  }

  // ─── CAMERA & ANGLE LOCK ───
  sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CAMERA & ANGLE LOCK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  if (config.refCameraAngle.trim()) {
    sections.push(`Reference camera angle: ${config.refCameraAngle.trim()}
Match the input camera angle exactly. Do not drift the perspective.
Whether input is front view, 3/4 angle, or any other angle:
  - The foreground, background vegetation, sky zone, and boundary
    must remain in the same relative positions as in the input.
  - Context does not change between renders of the same project.
  - Only the realism quality improves — not the composition.
Camera feel: natural 28-35mm lens, eye-level view, slight depth falloff.
${finalProjectType} sits comfortably in frame — not filling it. Breathing space around building.`);
  } else {
    sections.push(`Match the input camera angle exactly. Do not drift the perspective.
Whether input is front view, 3/4 angle, or any other angle:
  - The foreground, background vegetation, sky zone, and boundary
    must remain in the same relative positions as in the input.
  - Context does not change between renders of the same project.
  - Only the realism quality improves — not the composition.
Camera feel: natural 28-35mm lens, eye-level view, slight depth falloff.
${finalProjectType} sits comfortably in frame — not filling it. Breathing space around building.`);
  }

  // ─── ARCHITECTURE & MATERIALS ───
  sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ARCHITECTURE & MATERIALS — STRICT LOCK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Preserve all geometry exactly: facade, balcony, railings, porch, driveway,
windows, doors, roof — every element as shown in the input.`);

  if (config.refMaterials.trim()) {
    sections.push(`
Materials from reference image analysis:
  ${config.refMaterials.trim()}
Use exactly these materials and finishes. Only enhance realism: add texture
depth, surface reflections, subtle imperfections.
Do NOT change, swap, or reinterpret any material.`);
  } else {
    sections.push(`Materials: use exactly the same colors and finishes from the input image.
Only enhance realism: add texture depth, surface reflections, subtle imperfections.
Do NOT change, swap, or reinterpret any material.`);
  }

  if (config.refColors.trim()) {
    sections.push(`
Color palette from reference image analysis:
  ${config.refColors.trim()}`);
  }

  // ─── REFERENCE IMAGE DATA ───
  if (config.refLighting.trim() || config.refWeather.trim() || config.refArchStyle.trim()) {
    sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REFERENCE IMAGE ANALYSIS DATA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    if (config.refArchStyle.trim()) {
      sections.push(`  - Architectural style: ${config.refArchStyle.trim()}`);
    }
    if (config.refLighting.trim()) {
      sections.push(`  - Lighting style: ${config.refLighting.trim()}`);
    }
    if (config.refWeather.trim()) {
      sections.push(`  - Weather/Climate: ${config.refWeather.trim()}`);
    }
    if (config.refVegetation.trim()) {
      sections.push(`  - Vegetation type: ${config.refVegetation.trim()}`);
    }
    if (config.refCameraAngle.trim()) {
      sections.push(`  - Camera angle: ${config.refCameraAngle.trim()}`);
    }
    if (config.refMaterials.trim()) {
      sections.push(`  - Key materials: ${config.refMaterials.trim()}`);
    }
    if (config.refColors.trim()) {
      sections.push(`  - Color palette: ${config.refColors.trim()}`);
    }

    sections.push(`
Apply all above reference data consistently. Match the visual language,
material quality, lighting mood, and atmospheric conditions described above.`);
  }

  // ─── INTERIOR LIGHTING ───
  if (config.viewType !== 'Exterior Only') {
    sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
INTERIOR LIGHTING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Add subtle warm interior glow through windows: ${config.lightTemperature}K, soft and diffused.
${config.lightTemperature <= 3000 ? 'Warm amber residential tone — cozy, inviting, lived-in feeling.' : config.lightTemperature <= 4000 ? 'Neutral warm white — balanced, modern feel.' : 'Cool white tone — clean, contemporary feel.'}
Not dramatic — just enough to read as a lived-in ${finalProjectType.toLowerCase()}.`);
  }

  // ─── STYLE PRESET ───
  if (finalStylePreset && finalStylePreset !== 'None') {
    sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STYLE PRESET: ${finalStylePreset.toUpperCase()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    const presetMap: Record<string, string> = {
      'Luxury Premium': 'Render with premium luxury finish. High-end material quality. Sophisticated lighting. Magazine-quality presentation.',
      'Natural Organic': 'Emphasize natural materials and organic textures. Earthy tones. Harmonious with surrounding nature. Biophilic feel.',
      'Modern Minimal': 'Clean lines emphasized. Minimal visual clutter. Crisp whites and controlled palette. Architectural precision highlighted.',
      'Tropical Resort': 'Resort-quality presentation. Lush atmosphere. Vacation-lifestyle feel. Warm inviting ambiance.',
      'Traditional Heritage': 'Emphasize traditional Indian architectural details. Heritage material quality. Cultural authenticity. Timeless presentation.',
      'Contemporary Urban': 'Urban contemporary finish. Modern material palette. City context sensitivity. Sleek but warm.',
    };
    sections.push(presetMap[config.stylePreset] || `Apply custom style instructions: ${finalStylePreset}`);
  }

  // ─── CUSTOM INSTRUCTIONS ───
  if (config.customInstructions.trim()) {
    sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ADDITIONAL INSTRUCTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${config.customInstructions.trim()}`);
  }

  // ─── NEGATIVE PROMPT ───
  sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
NEGATIVE PROMPT (HARD BANS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
no redesign of architecture   |  no material replacement   |  no HDR sky
no banana trees               |  no exotic landscaping     |  no added compound wall (unless specified)
no removed compound wall      |  no changed composition    |  no pure white sky
no oversaturated greens       |  no harsh shadows          |  no CGI plastic look
no cartoon rendering          |  no anime style            |  no watercolor effect
no fisheye distortion         |  no tilt-shift             |  no miniature effect`);

  // ─── FINAL CONTROL LINE ───
  sections.push(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FINAL CONTROL LINE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Use the input image as strict reference for materials, colors, design, camera
angle, and composition. Enhance realism only — do not redesign anything.
Apply consistent cinematic grading: warm tones, soft contrast, muted
palette, natural sky, realistic vegetation suitable for ${finalLocation}. Same visual result every render.

Project: ${finalProjectType} | View: ${config.viewType}${config.viewType !== 'Interior Only' ? ` | Exterior Angle: ${finalExteriorView}` : ''}${config.viewType !== 'Exterior Only' ? ` | Interior: ${finalInteriorRoom}` : ''} | Location: ${finalLocation} | Compound Wall: ${finalCompoundWall}
${config.referenceImageName ? `Reference image: ${config.referenceImageName} — match all analyzed visual properties listed above.` : ''}`);

  return sections.join('\n');
}
