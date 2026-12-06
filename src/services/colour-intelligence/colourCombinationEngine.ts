
export type DesignCategory = 'website' | 'mobile' | 'marketing';

export type DesignType =
  // Website
  | 'home-page'
  | 'product-page'
  | 'gallery-page'
  | 'pricing-page'
  | 'about-us'
  | 'profile-page'
  // Mobile
  | 'home-tab'
  | 'product-tab'
  | 'profile-tab'
  | 'social-media'
  | 'notifications'
  | 'login-signup'
  // Marketing
  | 'social-media-post'
  | 'two-fold-flyer'
  | 'bi-fold-flyer'
  | 'tri-fold-flyer'
  | 'business-card'
  | 'presentation'
  | 'brochure';

// Previous application values retained for older saved combinations.
export type LegacyCombinationApplication =
  | 'website'
  | 'brochure'
  | 'business-card'
  | 'flyer'
  | 'social-media'
  | 'presentation';

export type CombinationApplication = DesignType | LegacyCombinationApplication;

export type CombinationShade = {
  id: string;
  shade_type: 'L' | 'D';
  level: number;
  shade_name: string | null;
  hex: string;
  usage_role: string | null;
  baseColourId: string;
  baseColourName: string;
};

export type CombinationSlot = {
  role: string;
  shade: CombinationShade;
};

export type ColourCombination = {
  id: string;
  application: CombinationApplication;
  category?: DesignCategory;
  designType?: DesignType;
  slots: CombinationSlot[];
  contrastRatio: number;
  contrastPass: boolean;
  description: string;
};

const HEX_PATTERN = /^#[0-9A-F]{6}$/i;

function getRGB(hex: string) {
  if (!HEX_PATTERN.test(hex)) return null;

  const value = hex.slice(1);

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

function getLinearChannel(value: number) {
  const channel = value / 255;

  return channel <= 0.04045
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string) {
  const rgb = getRGB(hex);
  if (!rgb) return 0;

  return (
    0.2126 * getLinearChannel(rgb.r) +
    0.7152 * getLinearChannel(rgb.g) +
    0.0722 * getLinearChannel(rgb.b)
  );
}

export function getContrastRatio(firstHex: string, secondHex: string) {
  const first = getRelativeLuminance(firstHex);
  const second = getRelativeLuminance(secondHex);

  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);

  return (lighter + 0.05) / (darker + 0.05);
}

function getHSL(hex: string) {
  const rgb = getRGB(hex);
  if (!rgb) return { h: 0, s: 0, l: 0 };

  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const difference = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (difference !== 0) {
    s = difference / (1 - Math.abs(2 * l - 1));

    switch (max) {
      case r:
        h = ((g - b) / difference) % 6;
        break;
      case g:
        h = (b - r) / difference + 2;
        break;
      default:
        h = (r - g) / difference + 4;
    }

    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s, l };
}

function getHueDifference(first: string, second: string) {
  const a = getHSL(first).h;
  const b = getHSL(second).h;
  const difference = Math.abs(a - b);

  return Math.min(difference, 360 - difference);
}

function chooseRandom<T>(items: T[]): T | null {
  if (items.length === 0) return null;

  return items[Math.floor(Math.random() * items.length)];
}

function getShadeScore(shade: CombinationShade) {
  const hsl = getHSL(shade.hex);

  return (
    hsl.s * 0.7 +
    (hsl.l > 0.12 && hsl.l < 0.75 ? 0.3 : 0)
  );
}

function chooseFromRanked<T>(items: T[], limit = 0.5): T | null {
  if (items.length === 0) return null;

  const candidateCount = Math.max(
    1,
    Math.ceil(items.length * limit)
  );

  return chooseRandom(items.slice(0, candidateCount));
}

function getUniqueShades(shades: CombinationShade[]) {
  const seen = new Set<string>();

  return shades.filter((shade) => {
    const hex = shade.hex.toUpperCase();

    if (seen.has(hex)) return false;

    seen.add(hex);
    return true;
  });
}

function selectShadeForRole(
  available: CombinationShade[],
  role: string,
  primary?: CombinationShade
): CombinationShade | null {
  if (available.length === 0) return null;

  const ranked = [...available].sort((a, b) => {
    const aHSL = getHSL(a.hex);
    const bHSL = getHSL(b.hex);

    if (role === 'Supporting') {
      return aHSL.s - bHSL.s;
    }

    if (role === 'Secondary' && primary) {
      const aDiff = getHueDifference(a.hex, primary.hex);
      const bDiff = getHueDifference(b.hex, primary.hex);

      const aScore =
        aHSL.s + (aDiff >= 20 && aDiff <= 110 ? 0.4 : 0);

      const bScore =
        bHSL.s + (bDiff >= 20 && bDiff <= 110 ? 0.4 : 0);

      return bScore - aScore;
    }

    if (role === 'Accent' && primary) {
      const aDiff = getHueDifference(a.hex, primary.hex);
      const bDiff = getHueDifference(b.hex, primary.hex);

      const aScore = aHSL.s + (aDiff >= 45 ? 0.4 : 0);
      const bScore = bHSL.s + (bDiff >= 45 ? 0.4 : 0);

      return bScore - aScore;
    }

    if (role === 'Additional') {
      return getShadeScore(b) - getShadeScore(a);
    }

    return getShadeScore(b) - getShadeScore(a);
  });

  return chooseFromRanked(ranked);
}

function getCategoryForDesign(designType: DesignType): DesignCategory {
  const websiteTypes: DesignType[] = [
    'home-page',
    'product-page',
    'gallery-page',
    'pricing-page',
    'about-us',
    'profile-page',
  ];

  const mobileTypes: DesignType[] = [
    'home-tab',
    'product-tab',
    'profile-tab',
    'social-media',
    'notifications',
    'login-signup',
  ];

  if (websiteTypes.includes(designType)) return 'website';
  if (mobileTypes.includes(designType)) return 'mobile';

  return 'marketing';
}

function getApplicationDescription(designType: DesignType) {
  const descriptions: Record<DesignType, string> = {
    'home-page': 'A balanced brand combination for a website home page.',
    'product-page': 'A product-focused colour combination for website product pages.',
    'gallery-page': 'A visual colour combination for image galleries.',
    'pricing-page': 'A clear and structured combination for pricing layouts.',
    'about-us': 'A brand-focused combination for About Us pages.',
    'profile-page': 'A professional combination for profile pages.',
    'home-tab': 'A cohesive colour combination for mobile home screens.',
    'product-tab': 'A product-focused combination for mobile applications.',
    'profile-tab': 'A personal and structured combination for mobile profiles.',
    'social-media': 'A bold colour combination for social media designs.',
    'notifications': 'A clear and accessible combination for notification designs.',
    'login-signup': 'A welcoming combination for login and signup screens.',
    'social-media-post': 'A vibrant combination for social media posts.',
    'two-fold-flyer': 'A coordinated combination for two-fold flyers.',
    'bi-fold-flyer': 'A coordinated combination for bi-fold flyers.',
    'tri-fold-flyer': 'A coordinated combination for tri-fold flyers.',
    'business-card': 'A professional combination for business cards.',
    'presentation': 'A cohesive combination for presentation slides.',
    'brochure': 'A coordinated combination for brochures.',
  };

  return descriptions[designType];
}

export function generateColourCombination(
  inputShades: CombinationShade[],
  designType: DesignType,
  previousCombination?: ColourCombination | null
): ColourCombination | null {
  const validShades = getUniqueShades(
    inputShades.filter(
      (shade) =>
        HEX_PATTERN.test(shade.hex) &&
        !!shade.baseColourId
    )
  );

  // Five distinct colours are required for every combination.
  if (validShades.length < 5) return null;

  const roleNames = [
    'Primary',
    'Secondary',
    'Accent',
    'Supporting',
    'Additional',
  ];

  function createCombination(): CombinationSlot[] {
    const remaining = [...validShades];

    // Primary: choose from the stronger available shades.
    const primaryCandidates = [...remaining].sort(
      (a, b) => getShadeScore(b) - getShadeScore(a)
    );

    const primaryShade = chooseFromRanked(primaryCandidates);

    if (!primaryShade) return [];

    const slots: CombinationSlot[] = [
      {
        role: 'Primary',
        shade: primaryShade,
      },
    ];

    // Remove the selected shade before selecting another.
    remaining.splice(
      remaining.findIndex((shade) => shade.hex === primaryShade.hex),
      1
    );

    for (const role of roleNames.slice(1)) {
      const selectedShade = selectShadeForRole(
        remaining,
        role,
        primaryShade
      );

      if (!selectedShade) return [];

      slots.push({
        role,
        shade: selectedShade,
      });

      const selectedIndex = remaining.findIndex(
        (shade) => shade.hex === selectedShade.hex
      );

      if (selectedIndex !== -1) {
        remaining.splice(selectedIndex, 1);
      }
    }

    return slots;
  }

  // Try multiple times to avoid immediately repeating the previous result.
  let slots: CombinationSlot[] = [];

  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = createCombination();

    if (candidate.length !== 5) continue;

    const candidateKey = candidate
      .map((slot) => slot.shade.hex.toUpperCase())
      .join('|');

    const previousKey = previousCombination?.slots
      .map((slot) => slot.shade.hex.toUpperCase())
      .join('|');

    slots = candidate;

    if (!previousKey || candidateKey !== previousKey) {
      break;
    }
  }

  if (slots.length !== 5) return null;

  const primary = slots.find(
    (slot) => slot.role === 'Primary'
  )?.shade;

  const supporting = slots.find(
    (slot) => slot.role === 'Supporting'
  )?.shade;

  if (!primary || !supporting) return null;

  const contrastRatio = getContrastRatio(
    primary.hex,
    supporting.hex
  );

  return {
    id: `${designType}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,
    application: designType,
    category: getCategoryForDesign(designType),
    designType,
    slots,
    contrastRatio,
    contrastPass: contrastRatio >= 3,
    description: getApplicationDescription(designType),
  };
}

export function getDesignCategories() {
  return [
    { value: 'website', label: 'Website' },
    { value: 'mobile', label: 'Mobile' },
    { value: 'marketing', label: 'Marketing' },
  ] satisfies {
    value: DesignCategory;
    label: string;
  }[];
}

export function getDesignTypes(category: DesignCategory) {
  const designs: Record<
    DesignCategory,
    { value: DesignType; label: string }[]
  > = {
    website: [
      { value: 'home-page', label: 'Home Page' },
      { value: 'product-page', label: 'Product Page' },
      { value: 'gallery-page', label: 'Gallery Page' },
      { value: 'pricing-page', label: 'Pricing Page' },
      { value: 'about-us', label: 'About Us' },
      { value: 'profile-page', label: 'Profile Page' },
    ],
    mobile: [
      { value: 'home-tab', label: 'Home Tab' },
      { value: 'product-tab', label: 'Product Tab' },
      { value: 'profile-tab', label: 'Profile Tab' },
      { value: 'social-media', label: 'Social Media' },
      { value: 'notifications', label: 'Notifications' },
      { value: 'login-signup', label: 'Login/Signup' },
    ],
    marketing: [
      { value: 'social-media-post', label: 'Social Media Post' },
      { value: 'two-fold-flyer', label: '2-Fold Flyer' },
      { value: 'bi-fold-flyer', label: 'Bi-Fold Flyer' },
      { value: 'tri-fold-flyer', label: 'Tri-Fold Flyer' },
      { value: 'business-card', label: 'Business Card' },
      { value: 'presentation', label: 'Presentation Slides' },
      { value: 'brochure', label: 'Brochures' },
    ],
  };

  return designs[category];
}

// Compatibility helper for saved combinations created before the update.
export function getSavedDesignDetails(
  saved: ColourCombination
): { category: DesignCategory; designType: DesignType } {
  if (saved.category && saved.designType) {
    return {
      category: saved.category,
      designType: saved.designType,
    };
  }

  const legacyMap: Record<
    LegacyCombinationApplication,
    { category: DesignCategory; designType: DesignType }
  > = {
    website: { category: 'website', designType: 'home-page' },
    brochure: { category: 'marketing', designType: 'brochure' },
    'business-card': { category: 'marketing', designType: 'business-card' },
    flyer: { category: 'marketing', designType: 'two-fold-flyer' },
    'social-media': { category: 'marketing', designType: 'social-media' },
    presentation: { category: 'marketing', designType: 'presentation' },
  };

  return legacyMap[saved.application as LegacyCombinationApplication] ?? {
    category: 'website',
    designType: 'home-page',
  };
}
