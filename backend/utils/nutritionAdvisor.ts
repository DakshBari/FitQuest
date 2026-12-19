export type FoodPreference = 'non-veg' | 'veg' | 'vegan' | 'jain';

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export type MacroKey = 'protein' | 'carbs' | 'fats';
export type MacroStatus = 'priority' | 'low-needed' | 'full';

export interface SingleMacroAnalysis {
  key: MacroKey;
  label: string;
  eaten: number;
  target: number;
  remaining: number;
  overBy: number;
  percentConsumed: number;
  percentRemaining: number;
  calorieShareRemaining: number;
  status: MacroStatus;
}

export interface MacroBalanceAnalysis {
  calories: {
    eaten: number;
    target: number;
    remaining: number;
    overBy: number;
    percentConsumed: number;
  };
  macros: Record<MacroKey, SingleMacroAnalysis>;
  neededMacros: SingleMacroAnalysis[];
  fullMacros: SingleMacroAnalysis[];
  targetRatios: {
    proteinPct: number;
    carbsPct: number;
    fatsPct: number;
  };
  focusLabel: string;
  focusDirective: string;
  allMet: boolean;
}

export interface DietMeta {
  key: FoodPreference;
  label: string;
  strictRule: string;
  forbiddenSummary: string;
  examples: string;
}

export interface MealSuggestionItem {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients?: string[];
  instructions?: string[];
}

interface CatalogMeal extends MealSuggestionItem {
  diets: FoodPreference[];
  ingredients: string[];
  instructions: string[];
}

export function normalizeFoodPreference(pref?: string): FoodPreference {
  const lower = (pref || '').toLowerCase().trim();
  if (lower === 'veg' || lower === 'vegetarian') return 'veg';
  if (lower === 'vegan') return 'vegan';
  if (lower === 'jain') return 'jain';
  return 'non-veg';
}

export function getDietMeta(pref: FoodPreference): DietMeta {
  switch (pref) {
    case 'veg':
      return {
        key: 'veg',
        label: 'Vegetarian',
        strictRule:
          'STRICT Vegetarian (lacto-vegetarian). NO meat, NO poultry (chicken/turkey), NO fish, NO seafood (salmon/tuna/shrimp/prawns), and NO eggs. Dairy (paneer, curd, Greek yogurt, milk, cheese, ghee) and plant-based foods are allowed.',
        forbiddenSummary: 'meat, poultry, fish, seafood, or eggs',
        examples: 'paneer, tofu, Greek yogurt/curd, lentils (dal), chickpeas, beans, soya chunks, nuts, seeds, fruits, vegetables, and whole grains',
      };
    case 'vegan':
      return {
        key: 'vegan',
        label: 'Vegan',
        strictRule:
          'STRICT Vegan. NO animal products whatsoever: NO meat, poultry, fish, seafood, eggs, milk, paneer, yogurt, curd, cheese, butter, ghee, whey protein, or honey.',
        forbiddenSummary: 'any meat, fish, eggs, dairy, whey, or honey',
        examples: 'tofu, tempeh, soya chunks, lentils, chickpeas, edamame, plant protein, plant milks, nuts, seeds, avocado, fruits, vegetables, and whole grains',
      };
    case 'jain':
      return {
        key: 'jain',
        label: 'Jain',
        strictRule:
          'STRICT Jain. NO meat, poultry, fish, seafood, or eggs. NO root vegetables (onion, garlic, potato, sweet potato, carrot, beetroot, radish, ginger, turnip, yam, shallots, scallions). Dairy, lentils, paneer, fruits, above-ground vegetables, grains, nuts, and seeds are allowed.',
        forbiddenSummary: 'meat, fish, eggs, honey, onion, garlic, or any root vegetables',
        examples: 'paneer, curd/milk, moong dal, rice, quinoa, oats, cucumber, spinach, capsicum, tomatoes, raw banana, nuts, seeds, and fruits',
      };
    default:
      return {
        key: 'non-veg',
        label: 'Non-Vegetarian',
        strictRule:
          'Non-Vegetarian (all standard foods allowed: meat, poultry, fish, seafood, eggs, dairy, and plant-based foods).',
        forbiddenSummary: 'none',
        examples: 'chicken, fish, eggs, lean meat, Greek yogurt, paneer, tofu, lentils, oats, rice, sweet potato, avocado, nuts, and fruits',
      };
  }
}

const NON_VEG_PATTERN =
  /\b(chicken|turkey|beef|steak|pork|bacon|ham|lamb|mutton|veal|duck|poultry|meat|meatball|sausage|pepperoni|salami|fish|salmon|tuna|cod|tilapia|mackerel|sardine|trout|shrimp|prawn|crab|lobster|clam|mussel|oyster|squid|calamari|seafood|anchov(y|ies)|eggs?|omelet|omelette|frittata|egg white|gelatin|broth)\b/i;

const ANIMAL_DAIRY_PATTERN =
  /\b(milk|paneer|cheese|cheddar|mozzarella|parmesan|feta|ricotta|cottage cheese|yogurt|yoghurt|curd|dahi|lassi|buttermilk|butter|ghee|cream|whey|casein|mayo|mayonnaise|honey|kefir)\b/i;

const JAIN_FORBIDDEN_PATTERN =
  /\b(onion|garlic|potato|potatoes|sweet potato|carrot|carrots|beet|beetroot|radish|ginger|turnip|yam|shallot|leek|scallion|spring onion|honey|mushroom|mushrooms)\b/i;

export function isTextDietCompliant(text: string, pref: FoodPreference): boolean {
  if (pref === 'non-veg') return true;

  const normalized = text.toLowerCase();

  if (NON_VEG_PATTERN.test(normalized)) {
    // Allow explicit "plant-based broth" / "vegetable broth" / "veggie broth"
    const withoutPlantBroth = normalized
      .replace(/\b(vegetable|veggie|mushroom|plant-based)\s+broth\b/g, ' ')
      .replace(/\beggplant\b/g, ' ');
    if (NON_VEG_PATTERN.test(withoutPlantBroth)) {
      return false;
    }
  }

  if (pref === 'vegan') {
    const withoutPlantAlternatives = normalized
      .replace(/\b(almond|oat|soy|soya|coconut|rice|cashew|pea|hemp|plant)\s+milk\b/g, ' ')
      .replace(/\b(peanut|almond|cashew|hazelnut|walnut|pistachio|sunflower|sesame|cocoa|nut|seed)\s+butter\b/g, ' ')
      .replace(/\b(vegan|plant-based|dairy-free|soy|coconut)\s+(cheese|yogurt|yoghurt|cream|butter|mayo|mayonnaise|protein)\b/g, ' ')
      .replace(/\bbutternut\b/g, ' ')
      .replace(/\bcream\s+of\s+tartar\b/g, ' ');
    if (ANIMAL_DAIRY_PATTERN.test(withoutPlantAlternatives)) {
      return false;
    }
  }

  if (pref === 'jain') {
    if (JAIN_FORBIDDEN_PATTERN.test(normalized)) {
      return false;
    }
  }

  return true;
}

export function analyzeMacroBalance(
  totals: Partial<MacroTotals>,
  goals: Partial<MacroTotals>
): MacroBalanceAnalysis {
  const calTarget = Math.max(0, Number(goals.calories) || 2000);
  const pTarget = Math.max(0, Number(goals.protein) || 150);
  const cTarget = Math.max(0, Number(goals.carbs) || 200);
  const fTarget = Math.max(0, Number(goals.fats) || 65);

  const calEaten = Math.max(0, Math.round(Number(totals.calories) || 0));
  const pEaten = Math.max(0, Math.round(Number(totals.protein) || 0));
  const cEaten = Math.max(0, Math.round(Number(totals.carbs) || 0));
  const fEaten = Math.max(0, Math.round(Number(totals.fats) || 0));

  const buildMacro = (
    key: MacroKey,
    label: string,
    eaten: number,
    target: number,
    kcalPerGram: number,
    fullGramThreshold: number
  ): SingleMacroAnalysis => {
    const remaining = Math.round(Math.max(0, target - eaten));
    const overBy = Math.round(Math.max(0, eaten - target));
    const percentConsumed = target > 0 ? Math.round((eaten / target) * 100) : 100;
    const percentRemaining = target > 0 ? Math.max(0, Math.round(((target - eaten) / target) * 100)) : 0;
    const status: MacroStatus =
      percentConsumed >= 90 || remaining <= fullGramThreshold
        ? 'full'
        : percentConsumed >= 60
          ? 'low-needed'
          : 'priority';

    return {
      key,
      label,
      eaten,
      target,
      remaining,
      overBy,
      percentConsumed,
      percentRemaining,
      calorieShareRemaining: remaining * kcalPerGram,
      status,
    };
  };

  const protein = buildMacro('protein', 'Protein', pEaten, pTarget, 4, 8);
  const carbs = buildMacro('carbs', 'Carbs', cEaten, cTarget, 4, 10);
  const fats = buildMacro('fats', 'Fats', fEaten, fTarget, 9, 5);

  const allMacros = [protein, carbs, fats];
  const sortedByNeed = [...allMacros].sort((a, b) => {
    if (b.percentRemaining !== a.percentRemaining) return b.percentRemaining - a.percentRemaining;
    return b.calorieShareRemaining - a.calorieShareRemaining;
  });

  const neededMacros = sortedByNeed.filter((m) => m.status !== 'full');
  const fullMacros = sortedByNeed.filter((m) => m.status === 'full');

  const totalRemainingMacroKcal =
    protein.calorieShareRemaining + carbs.calorieShareRemaining + fats.calorieShareRemaining;

  const targetRatios =
    totalRemainingMacroKcal > 0
      ? {
          proteinPct: Math.round((protein.calorieShareRemaining / totalRemainingMacroKcal) * 100),
          carbsPct: Math.round((carbs.calorieShareRemaining / totalRemainingMacroKcal) * 100),
          fatsPct: Math.round((fats.calorieShareRemaining / totalRemainingMacroKcal) * 100),
        }
      : { proteinPct: 33, carbsPct: 34, fatsPct: 33 };

  const calRemaining = Math.round(Math.max(0, calTarget - calEaten));
  const calOver = Math.round(Math.max(0, calEaten - calTarget));
  const calPercent = calTarget > 0 ? Math.round((calEaten / calTarget) * 100) : 100;

  let focusLabel = 'Balanced Meal';
  let focusDirective =
    'All three macros still have room left today. Recommend balanced meals whose macro split mirrors the remaining grams.';
  let allMet = false;

  const spread = sortedByNeed[0].percentRemaining - sortedByNeed[2].percentRemaining;

  if (neededMacros.length === 0 || (calRemaining <= 80 && fullMacros.length >= 2)) {
    allMet = true;
    focusLabel = 'Targets Met · Light Options';
    focusDirective =
      'Daily calorie and macro targets are essentially reached. Do NOT suggest heavy or high-protein meals. Recommend hydration and, only if hungry, very light low-calorie options.';
  } else if (
    protein.status === 'full' &&
    carbs.status !== 'full' &&
    fats.status !== 'full'
  ) {
    focusLabel = 'Carbs & Fats · Low Protein';
    focusDirective = `Protein is already nearly full (${protein.percentConsumed}% done, only ${protein.remaining}g left), while Carbs (${carbs.percentConsumed}%, ${carbs.remaining}g left) and Fats (${fats.percentConsumed}%, ${fats.remaining}g left) are significantly behind. STRONGLY prioritize carb- and healthy-fat-rich meals with LOW protein (ideally under ~12g protein per meal). Do NOT recommend high-protein meals, protein shakes, chicken breast, or heavy paneer/egg dishes.`;
  } else if (
    protein.status === 'full' &&
    carbs.status !== 'full' &&
    fats.status === 'full'
  ) {
    focusLabel = 'Carb Focused · Light Protein & Fat';
    focusDirective = `Protein (${protein.percentConsumed}%) and Fats (${fats.percentConsumed}%) are nearly full, while Carbs (${carbs.percentConsumed}%, ${carbs.remaining}g left) are still low. Recommend complex-carb-focused meals or snacks that are LOW in both protein and fat (e.g., fruit, oats, rice, whole-grain toast, energy bowls). Do NOT suggest high-protein or fatty foods.`;
  } else if (
    protein.status === 'full' &&
    carbs.status === 'full' &&
    fats.status !== 'full'
  ) {
    focusLabel = 'Healthy Fats Focused';
    focusDirective = `Protein (${protein.percentConsumed}%) and Carbs (${carbs.percentConsumed}%) are nearly full, while Fats (${fats.percentConsumed}%, ${fats.remaining}g left) need attention. Recommend compact healthy-fat-focused options (e.g., avocado, mixed nuts, seeds, nut butter, olive oil) while keeping protein and carbs minimal.`;
  } else if (
    carbs.status === 'full' &&
    protein.status !== 'full' &&
    fats.status === 'full'
  ) {
    focusLabel = 'Lean Protein · Low Carb & Fat';
    focusDirective = `Carbs (${carbs.percentConsumed}%) and Fats (${fats.percentConsumed}%) are nearly full, while Protein (${protein.percentConsumed}%, ${protein.remaining}g left) is still low. Recommend very lean, high-protein, low-carb, low-fat meals. Avoid rice, bread, pasta, oats, sugar, and heavy oils/nuts.`;
  } else if (
    carbs.status === 'full' &&
    protein.status !== 'full' &&
    fats.status !== 'full'
  ) {
    focusLabel = 'High Protein & Fats · Low Carb';
    focusDirective = `Carbs are nearly full (${carbs.percentConsumed}% done, only ${carbs.remaining}g left), while Protein (${protein.percentConsumed}%, ${protein.remaining}g left) and Fats (${fats.percentConsumed}%, ${fats.remaining}g left) are lagging. Strongly prioritize high-protein, low-carb meals with moderate healthy fats. Avoid carb-heavy foods like rice, pasta, bread, oats, and sugary snacks.`;
  } else if (
    fats.status === 'full' &&
    protein.status !== 'full' &&
    carbs.status !== 'full'
  ) {
    focusLabel = 'Protein & Carbs · Low Fat';
    focusDirective = `Fats are nearly full (${fats.percentConsumed}% done, only ${fats.remaining}g left), while Protein (${protein.percentConsumed}%, ${protein.remaining}g left) and Carbs (${carbs.percentConsumed}%, ${carbs.remaining}g left) still need room. Recommend low-fat meals rich in protein and complex carbs. Avoid fried foods, heavy oils, ghee, butter, cheese, and lots of nuts.`;
  } else if (spread >= 20) {
    const top = sortedByNeed[0];
    const bottom = sortedByNeed[2];
    if (top.key === 'protein') {
      focusLabel =
        bottom.key === 'carbs'
          ? 'High Protein · Lower Carb'
          : 'High Protein · Lower Fat';
    } else if (top.key === 'carbs') {
      focusLabel =
        bottom.key === 'protein'
          ? 'Carb Focused · Moderate Protein'
          : 'Carb Focused · Lower Fat';
    } else {
      focusLabel =
        bottom.key === 'protein'
          ? 'Healthy Fats · Moderate Protein'
          : 'Healthy Fats · Lower Carb';
    }
    focusDirective = `${top.label} is furthest behind (${top.percentConsumed}% done, ${top.remaining}g remaining) while ${bottom.label} is closest to target (${bottom.percentConsumed}% done, ${bottom.remaining}g remaining). Weight meal suggestions toward ${top.label.toLowerCase()} (and ${sortedByNeed[1].label.toLowerCase()} if remaining) while keeping ${bottom.label.toLowerCase()} lighter.`;
  }

  return {
    calories: {
      eaten: calEaten,
      target: calTarget,
      remaining: calRemaining,
      overBy: calOver,
      percentConsumed: calPercent,
    },
    macros: { protein, carbs, fats },
    neededMacros,
    fullMacros,
    targetRatios,
    focusLabel,
    focusDirective,
    allMet,
  };
}

// Rich catalog covering all macro profiles and all 4 diet preferences.
// Every meal's diet tags are double-checked against strict diet rules.
const MEAL_CATALOG: CatalogMeal[] = [
  // ── HIGH PROTEIN, LOW CARB (lean) ─────────────────────────────────────
  {
    name: 'Herb-Grilled Chicken & Cucumber Salad',
    description: 'Lean grilled chicken breast over crisp cucumber, lettuce, and lemon-herb dressing.',
    calories: 280,
    protein: 42,
    carbs: 7,
    fats: 8,
    diets: ['non-veg'],
    ingredients: ['Chicken breast', 'Cucumber', 'Lettuce', 'Lemon juice', 'Herbs'],
    instructions: ['Grill seasoned chicken breast', 'Slice over cucumber and greens', 'Finish with lemon juice'],
  },
  {
    name: 'Egg White & Spinach Scramble',
    description: 'Fluffy egg whites scrambled with spinach, bell peppers, and light herbs.',
    calories: 190,
    protein: 32,
    carbs: 6,
    fats: 4,
    diets: ['non-veg'],
    ingredients: ['Egg whites', 'Spinach', 'Bell pepper', 'Salt & pepper'],
    instructions: ['Sauté spinach and bell pepper', 'Add egg whites and scramble until set'],
  },
  {
    name: 'Low-Fat Paneer Tikka & Greens',
    description: 'Spiced grilled low-fat paneer cubes served with crisp cucumber and mint salad.',
    calories: 290,
    protein: 30,
    carbs: 8,
    fats: 14,
    diets: ['non-veg', 'veg', 'jain'],
    ingredients: ['Low-fat paneer', 'Curd', 'Capsicum', 'Cucumber', 'Mint'],
    instructions: ['Marinate paneer with spiced curd', 'Grill with capsicum until charred', 'Serve with cucumber salad'],
  },
  {
    name: 'Crispy Spiced Tofu & Broccoli Bowl',
    description: 'Air-fried extra-firm tofu tossed with steamed broccoli and sesame-lime dressing.',
    calories: 270,
    protein: 28,
    carbs: 11,
    fats: 12,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Extra-firm tofu', 'Broccoli', 'Lime juice', 'Soy sauce', 'Spices'],
    instructions: ['Pan-sear or air-fry tofu cubes', 'Steam broccoli until tender-crisp', 'Toss with lime-soy glaze'],
  },
  {
    name: 'Hung Curd / Greek Yogurt Protein Bowl',
    description: 'Strained low-fat curd whisked with chia seeds and a pinch of cinnamon.',
    calories: 210,
    protein: 24,
    carbs: 9,
    fats: 7,
    diets: ['non-veg', 'veg', 'jain'],
    ingredients: ['Greek yogurt / Hung curd', 'Chia seeds', 'Cinnamon'],
    instructions: ['Whisk hung curd until smooth', 'Top with chia seeds and cinnamon'],
  },
  {
    name: 'Soya Chunks Stir-Fry (No Onion/Garlic)',
    description: 'Protein-packed boiled soya chunks sautéed with capsicum, spinach, and spices.',
    calories: 260,
    protein: 34,
    carbs: 16,
    fats: 5,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Soya chunks', 'Capsicum', 'Spinach', 'Cumin', 'Lemon juice'],
    instructions: ['Boil and squeeze soya chunks', 'Stir-fry with capsicum and spinach', 'Finish with lemon'],
  },

  // ── HIGH PROTEIN + MODERATE HEALTHY FATS, LOW CARB ────────────────────
  {
    name: 'Grilled Salmon & Asparagus Plate',
    description: 'Omega-3 rich salmon fillet paired with roasted asparagus and olive oil drizzle.',
    calories: 440,
    protein: 38,
    carbs: 8,
    fats: 28,
    diets: ['non-veg'],
    ingredients: ['Salmon fillet', 'Asparagus', 'Olive oil', 'Lemon'],
    instructions: ['Bake salmon at 200°C for 14 mins', 'Roast asparagus with olive oil', 'Serve with lemon'],
  },
  {
    name: 'Paneer Bhurji with Avocado Slices',
    description: 'Crumbled spiced paneer cooked with tomato and capsicum, topped with fresh avocado.',
    calories: 420,
    protein: 26,
    carbs: 10,
    fats: 30,
    diets: ['non-veg', 'veg', 'jain'],
    ingredients: ['Paneer', 'Avocado', 'Tomato', 'Capsicum', 'Cumin'],
    instructions: ['Sauté tomato and capsicum with cumin', 'Add crumbled paneer', 'Serve with sliced avocado'],
  },
  {
    name: 'Tofu, Edamame & Peanut Crunch Salad',
    description: 'High-protein tofu and edamame greens finished with roasted peanuts and sesame oil.',
    calories: 410,
    protein: 28,
    carbs: 16,
    fats: 26,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Tofu', 'Shelled edamame', 'Cucumber', 'Roasted peanuts', 'Sesame oil'],
    instructions: ['Cube seared tofu', 'Toss with edamame and cucumber', 'Drizzle sesame oil and top with peanuts'],
  },

  // ── HIGH CARB, LOW PROTEIN, LOW FAT ───────────────────────────────────
  {
    name: 'Honey Banana Oat Bowl',
    description: 'Warm cooked oats topped with sliced banana, raisins, and a drizzle of honey.',
    calories: 340,
    protein: 7,
    carbs: 72,
    fats: 4,
    diets: ['non-veg', 'veg'],
    ingredients: ['Rolled oats', 'Banana', 'Raisins', 'Honey', 'Water'],
    instructions: ['Simmer oats in water until creamy', 'Top with sliced banana, raisins, and honey'],
  },
  {
    name: 'Maple Banana & Berry Oat Bowl',
    description: 'Fast-energy plant-based oatmeal topped with ripe banana, blueberries, and maple syrup.',
    calories: 340,
    protein: 7,
    carbs: 73,
    fats: 3,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Rolled oats', 'Banana', 'Blueberries', 'Maple syrup', 'Water'],
    instructions: ['Cook oats in water', 'Top with banana slices, berries, and maple syrup'],
  },
  {
    name: 'Steamed Jasmine Rice & Mango Fruit Bowl',
    description: 'Light jasmine rice paired with sweet diced mango and a squeeze of lime.',
    calories: 320,
    protein: 5,
    carbs: 72,
    fats: 1,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Jasmine rice', 'Ripe mango', 'Lime juice'],
    instructions: ['Serve warm or chilled rice', 'Top with sweet diced mango and lime'],
  },
  {
    name: 'Roasted Sweet Potato with Cinnamon',
    description: 'Soft roasted sweet potato wedges dusted with cinnamon for clean complex carbs.',
    calories: 260,
    protein: 4,
    carbs: 60,
    fats: 1,
    diets: ['non-veg', 'veg', 'vegan'],
    ingredients: ['Sweet potato', 'Cinnamon', 'Pinch of salt'],
    instructions: ['Cube sweet potato', 'Roast until caramelized', 'Dust with cinnamon'],
  },
  {
    name: 'Poha with Peas & Lemon',
    description: 'Flattened rice tossed with green peas, curry leaves, turmeric, and fresh lemon.',
    calories: 290,
    protein: 6,
    carbs: 58,
    fats: 4,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Flattened rice (poha)', 'Green peas', 'Curry leaves', 'Turmeric', 'Lemon'],
    instructions: ['Rinse poha gently', 'Temper curry leaves and peas with turmeric', 'Fold in poha and squeeze lemon'],
  },

  // ── HIGH CARB + HEALTHY FATS, LOW PROTEIN ─────────────────────────────
  {
    name: 'Avocado Sourdough Toast with Fruit',
    description: 'Crispy whole-grain sourdough mashed with creamy avocado, served alongside fresh berries.',
    calories: 390,
    protein: 7,
    carbs: 48,
    fats: 19,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Sourdough bread', 'Avocado', 'Berries', 'Lemon', 'Chili flakes'],
    instructions: ['Toast sourdough slices', 'Mash avocado with lemon and spread', 'Serve with fresh berries'],
  },
  {
    name: 'Banana Almond Butter Energy Toast',
    description: 'Whole-wheat toast layered with almond butter, sliced banana, and dates.',
    calories: 430,
    protein: 10,
    carbs: 56,
    fats: 20,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Whole-wheat toast', 'Almond butter', 'Banana', 'Chopped dates'],
    instructions: ['Toast bread', 'Spread almond butter generously', 'Top with banana slices and dates'],
  },
  {
    name: 'Coconut Mango Chia Rice Pudding',
    description: 'Creamy rice cooked in light coconut milk with mango cubes and toasted coconut.',
    calories: 410,
    protein: 6,
    carbs: 58,
    fats: 17,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['White rice', 'Light coconut milk', 'Mango', 'Chia seeds'],
    instructions: ['Simmer rice with coconut milk', 'Stir in chia seeds', 'Top with fresh mango'],
  },
  {
    name: 'Sweet Potato & Avocado Harvest Bowl',
    description: 'Caramelized sweet potato cubes paired with sliced avocado, corn, and olive oil-lime dressing.',
    calories: 420,
    protein: 7,
    carbs: 52,
    fats: 21,
    diets: ['non-veg', 'veg', 'vegan'],
    ingredients: ['Sweet potato', 'Avocado', 'Sweet corn', 'Olive oil', 'Lime'],
    instructions: ['Roast sweet potato until tender', 'Top with sliced avocado and corn', 'Drizzle lime-olive oil dressing'],
  },
  {
    name: 'Date, Walnut & Banana Smoothie Bowl',
    description: 'Rich energy blend of ripe banana, dates, walnuts, and oat milk — low in protein.',
    calories: 400,
    protein: 8,
    carbs: 55,
    fats: 18,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Banana', 'Dates', 'Walnuts', 'Oat milk', 'Cinnamon'],
    instructions: ['Blend banana, dates, and oat milk', 'Top with chopped walnuts and cinnamon'],
  },

  // ── HEALTHY FATS FOCUSED, LOW PROTEIN & LOW CARB ──────────────────────
  {
    name: 'Avocado & Olive Oil Cucumber Plate',
    description: 'Sliced ripe avocado and crisp cucumber finished with extra-virgin olive oil and seeds.',
    calories: 270,
    protein: 4,
    carbs: 11,
    fats: 25,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Avocado', 'Cucumber', 'Olive oil', 'Pumpkin seeds', 'Sea salt'],
    instructions: ['Slice avocado and cucumber', 'Drizzle olive oil and sprinkle seeds'],
  },
  {
    name: 'Walnut, Almond & Dark Chocolate Mix',
    description: 'Compact healthy-fat snack combining raw walnuts, almonds, and 85% dark chocolate.',
    calories: 290,
    protein: 7,
    carbs: 11,
    fats: 25,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Walnuts', 'Almonds', '85% dark chocolate'],
    instructions: ['Portion mixed nuts with two squares of dark chocolate'],
  },
  {
    name: 'Herb Olive Oil Dip with Bell Peppers',
    description: 'Crisp bell pepper and celery sticks with creamy avocado-olive oil herb dip.',
    calories: 230,
    protein: 3,
    carbs: 9,
    fats: 21,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Avocado', 'Olive oil', 'Bell pepper', 'Celery', 'Herbs'],
    instructions: ['Blend avocado with olive oil and herbs', 'Serve with sliced peppers and celery'],
  },

  // ── HIGH PROTEIN + HIGH CARB, LOW FAT ─────────────────────────────────
  {
    name: 'Chicken Breast & Steamed Rice Bowl',
    description: 'Lean grilled chicken breast with steamed jasmine rice and crunchy broccoli.',
    calories: 440,
    protein: 40,
    carbs: 54,
    fats: 5,
    diets: ['non-veg'],
    ingredients: ['Chicken breast', 'Jasmine rice', 'Broccoli', 'Soy-lemon glaze'],
    instructions: ['Grill chicken breast', 'Serve over steamed rice and broccoli'],
  },
  {
    name: 'Moong Dal Khichdi with Low-Fat Curd',
    description: 'Light comfort bowl of yellow moong dal and rice paired with low-fat curd.',
    calories: 390,
    protein: 22,
    carbs: 62,
    fats: 5,
    diets: ['non-veg', 'veg', 'jain'],
    ingredients: ['Yellow moong dal', 'Rice', 'Low-fat curd', 'Turmeric', 'Cumin'],
    instructions: ['Pressure cook dal and rice with turmeric', 'Serve warm with low-fat curd'],
  },
  {
    name: 'Chickpea & Quinoa Power Bowl',
    description: 'Fluffy quinoa and spiced chickpeas tossed with tomato, cucumber, and lemon.',
    calories: 410,
    protein: 19,
    carbs: 64,
    fats: 7,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Quinoa', 'Boiled chickpeas', 'Tomato', 'Cucumber', 'Lemon'],
    instructions: ['Cook quinoa until fluffy', 'Combine with chickpeas, cucumber, and tomato', 'Dress with lemon'],
  },

  // ── BALANCED MEALS ────────────────────────────────────────────────────
  {
    name: 'Mediterranean Chicken & Quinoa Bowl',
    description: 'Balanced grilled chicken, quinoa, cucumber, olives, and light olive oil dressing.',
    calories: 490,
    protein: 36,
    carbs: 44,
    fats: 17,
    diets: ['non-veg'],
    ingredients: ['Chicken breast', 'Quinoa', 'Cucumber', 'Olives', 'Olive oil'],
    instructions: ['Combine cooked quinoa and grilled chicken', 'Top with cucumber, olives, and olive oil'],
  },
  {
    name: 'Paneer, Brown Rice & Mixed Veggie Bowl',
    description: 'Well-rounded bowl with sautéed paneer, brown rice, capsicum, and light ghee.',
    calories: 470,
    protein: 23,
    carbs: 50,
    fats: 19,
    diets: ['non-veg', 'veg', 'jain'],
    ingredients: ['Paneer', 'Brown rice', 'Capsicum', 'Green beans', 'Ghee'],
    instructions: ['Sauté veggies and paneer lightly', 'Serve over warm brown rice'],
  },
  {
    name: 'Tofu, Quinoa & Avocado Nourish Bowl',
    description: 'Balanced plant-based bowl featuring seared tofu, quinoa, greens, and avocado.',
    calories: 460,
    protein: 22,
    carbs: 48,
    fats: 19,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Tofu', 'Quinoa', 'Avocado', 'Spinach', 'Lemon'],
    instructions: ['Layer spinach and quinoa', 'Add seared tofu and avocado slices', 'Drizzle lemon'],
  },

  // ── LIGHT / LOW-CALORIE (WHEN TARGETS ARE MET) ────────────────────────
  {
    name: 'Mint Cucumber & Lemon Detox Bowl',
    description: 'Refreshing low-calorie cucumber bowl with mint, lime, and a pinch of roasted cumin.',
    calories: 60,
    protein: 2,
    carbs: 12,
    fats: 0,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Cucumber', 'Fresh mint', 'Lime juice', 'Roasted cumin'],
    instructions: ['Slice cucumber thin', 'Toss with mint, lime, and roasted cumin'],
  },
  {
    name: 'Fresh Berry & Mint Cup',
    description: 'Light bowl of mixed berries topped with torn fresh mint leaves.',
    calories: 85,
    protein: 1,
    carbs: 19,
    fats: 1,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Strawberries', 'Blueberries', 'Fresh mint'],
    instructions: ['Rinse berries and serve chilled with mint'],
  },
  {
    name: 'Spiced Lemon Chia Water & Celery Sticks',
    description: 'Hydrating zero-heaviness refresher with lemon, soaked chia seeds, and crisp celery.',
    calories: 55,
    protein: 2,
    carbs: 6,
    fats: 2,
    diets: ['non-veg', 'veg', 'vegan', 'jain'],
    ingredients: ['Water', 'Lemon juice', 'Chia seeds', 'Celery sticks'],
    instructions: ['Stir chia seeds into lemon water', 'Enjoy with crisp celery sticks'],
  },
];

function scoreMealForRemaining(meal: CatalogMeal, balance: MacroBalanceAnalysis): number {
  if (balance.allMet) {
    // Prefer lightest meals when daily targets are met
    return 100 - meal.calories * 0.2;
  }

  const mealTotalMacroKcal = Math.max(1, meal.protein * 4 + meal.carbs * 4 + meal.fats * 9);
  const mealPRatio = (meal.protein * 4) / mealTotalMacroKcal;
  const mealCRatio = (meal.carbs * 4) / mealTotalMacroKcal;
  const mealFRatio = (meal.fats * 9) / mealTotalMacroKcal;

  const targetPRatio = balance.targetRatios.proteinPct / 100;
  const targetCRatio = balance.targetRatios.carbsPct / 100;
  const targetFRatio = balance.targetRatios.fatsPct / 100;

  // Ratio similarity score (0..100, higher is closer match to remaining macro proportions)
  const ratioDiff =
    Math.abs(mealPRatio - targetPRatio) +
    Math.abs(mealCRatio - targetCRatio) +
    Math.abs(mealFRatio - targetFRatio);
  let score = 100 - ratioDiff * 55;

  // Strongly penalize overshooting macros that are already full/nearly full
  const { protein, carbs, fats } = balance.macros;
  if (protein.status === 'full' && meal.protein > Math.max(12, protein.remaining + 6)) {
    score -= (meal.protein - protein.remaining) * 1.9;
  }
  if (carbs.status === 'full' && meal.carbs > Math.max(15, carbs.remaining + 8)) {
    score -= (meal.carbs - carbs.remaining) * 1.5;
  }
  if (fats.status === 'full' && meal.fats > Math.max(8, fats.remaining + 4)) {
    score -= (meal.fats - fats.remaining) * 2.5;
  }

  // Soft penalty if meal vastly exceeds remaining calorie budget
  if (balance.calories.remaining > 0 && meal.calories > balance.calories.remaining + 100) {
    score -= (meal.calories - balance.calories.remaining - 100) * 0.12;
  }

  // Mild preference for meals that make meaningful progress on the most-needed macro
  const topNeed = balance.neededMacros[0];
  if (topNeed) {
    const mealVal = meal[topNeed.key];
    if (mealVal >= Math.min(topNeed.remaining * 0.2, topNeed.key === 'fats' ? 12 : 20)) {
      score += 8;
    }
  }

  return score;
}

export function selectSmartFallbackMeals(
  pref: FoodPreference,
  balance: MacroBalanceAnalysis,
  count = 3
): MealSuggestionItem[] {
  const eligible = MEAL_CATALOG.filter(
    (m) => m.diets.includes(pref) && isTextDietCompliant(`${m.name} ${m.description}`, pref)
  );

  return eligible
    .map((meal) => ({ meal, score: scoreMealForRemaining(meal, balance) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ meal }) => ({
      name: meal.name,
      description: meal.description,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fats: meal.fats,
      ingredients: meal.ingredients,
      instructions: meal.instructions,
    }));
}

function getDietMacroSources(pref: FoodPreference, macro: MacroKey): string {
  if (macro === 'protein') {
    if (pref === 'vegan') return 'tofu, tempeh, soya chunks, edamame, lentils, or plant protein';
    if (pref === 'jain') return 'low-fat paneer, hung curd, moong dal, tofu, or soya chunks';
    if (pref === 'veg') return 'paneer, Greek yogurt/curd, tofu, soya chunks, lentils, or chickpeas';
    return 'chicken breast, fish, egg whites, Greek yogurt, paneer, or tofu';
  }
  if (macro === 'carbs') {
    if (pref === 'jain') return 'oats, rice, quinoa, poha, fruits (mango, banana, berries), or dates';
    return 'oats, rice, sweet potato, whole-grain sourdough, poha, or fruits';
  }
  // fats
  if (pref === 'vegan') return 'avocado, walnuts, almonds, chia/flax seeds, nut butter, or olive oil';
  if (pref === 'jain') return 'avocado, walnuts, almonds, seeds, nut butter, olive oil, or light ghee';
  if (pref === 'veg') return 'avocado, walnuts, almonds, seeds, nut butter, olive oil, or ghee';
  return 'avocado, salmon, walnuts, almonds, seeds, nut butter, or olive oil';
}

export function buildMacroAwareFallbackSuggestions(
  type: string,
  pref: FoodPreference,
  totals: Partial<MacroTotals>,
  goals: Partial<MacroTotals>
) {
  const dietMeta = getDietMeta(pref);
  const balance = analyzeMacroBalance(totals, goals);

  if (type === 'today') {
    const { protein, carbs, fats } = balance.macros;
    const summaryParts: string[] = [];

    if (balance.calories.remaining > 0) {
      summaryParts.push(
        `You've logged ${balance.calories.eaten}/${balance.calories.target} kcal today (${balance.calories.remaining} kcal left).`
      );
    } else {
      summaryParts.push(
        `You've reached your ${balance.calories.target} kcal target today (${balance.calories.eaten} kcal logged).`
      );
    }

    summaryParts.push(
      `Macro progress: Protein ${protein.percentConsumed}% (${protein.remaining}g left), Carbs ${carbs.percentConsumed}% (${carbs.remaining}g left), Fats ${fats.percentConsumed}% (${fats.remaining}g left).`
    );

    if (balance.allMet) {
      summaryParts.push('All targets are close to complete, so focus on hydration and light options only.');
    } else {
      summaryParts.push(`Best next focus (${dietMeta.label}): ${balance.focusLabel}.`);
    }

    const recommendations: string[] = [];
    if (balance.allMet) {
      recommendations.push(
        'Your daily macro targets are essentially met — keep any extra snack very light (e.g. cucumber or fresh berries).'
      );
    } else {
      for (const m of balance.neededMacros) {
        recommendations.push(
          `${m.label} is at ${m.percentConsumed}% (${m.remaining}g remaining) — add ${dietMeta.label.toLowerCase()} sources like ${getDietMacroSources(pref, m.key)}.`
        );
      }
      for (const m of balance.fullMacros) {
        recommendations.push(
          `Ease off ${m.label.toLowerCase()} for the rest of today — you're already at ${m.percentConsumed}% (${m.eaten}/${m.target}g${m.overBy > 0 ? `, +${m.overBy}g over` : `, only ${m.remaining}g left`}).`
        );
      }
    }

    recommendations.push('Drink plenty of water and space your remaining meals comfortably.');

    return {
      summary: summaryParts.join(' '),
      recommendations: recommendations.slice(0, 4),
      mealSuggestions: selectSmartFallbackMeals(pref, balance, 3),
      dietPreference: pref,
      dietLabel: dietMeta.label,
      macroBalance: balance,
    };
  }

  // Weekly / overall macro-gap-aware fallback
  const label = type === 'weekly' ? '7-day daily average' : '30-day daily average';
  const sorted = [...balance.neededMacros, ...balance.fullMacros];
  const biggestGap = sorted[0];
  const closest = sorted[sorted.length - 1];

  const hasLogged = balance.calories.eaten > 0;
  const recommendations: string[] = [];

  if (hasLogged) {
    if (biggestGap.status !== 'full') {
      recommendations.push(
        `Your ${label} for ${biggestGap.label.toLowerCase()} is ${biggestGap.eaten}g/${biggestGap.target}g (${biggestGap.percentConsumed}%) — prioritize ${dietMeta.label.toLowerCase()} sources like ${getDietMacroSources(pref, biggestGap.key)}.`
      );
    }
    if (closest.key !== biggestGap.key) {
      recommendations.push(
        `${closest.label} is your closest macro at ${closest.percentConsumed}% (${closest.eaten}g/${closest.target}g) — keep that consistency while balancing the other macros.`
      );
    }
  } else {
    recommendations.push(
      `Start logging meals daily so recommendations can tailor your exact ${dietMeta.label.toLowerCase()} carb, protein, and fat balance.`
    );
  }

  recommendations.push(
    `All suggestions respect your ${dietMeta.label} diet (no ${dietMeta.forbiddenSummary === 'none' ? 'restrictions' : dietMeta.forbiddenSummary}).`
  );
  recommendations.push(
    'Prep staple ingredients ahead of time so hitting your remaining daily macros is effortless.'
  );

  return {
    summary: hasLogged
      ? `Based on your ${label} (${balance.calories.eaten}/${balance.calories.target} kcal), ${biggestGap.label} has the largest gap (${biggestGap.percentConsumed}% of target) while ${closest.label} is strongest (${closest.percentConsumed}%). All recommendations follow your ${dietMeta.label} preference.`
      : `Your ${type} nutrition summary will get sharper as you log more meals. All recommendations strictly follow your ${dietMeta.label} diet and balance your carbs, protein, and fats.`,
    recommendations: recommendations.slice(0, 5),
    mealSuggestions: [],
    dietPreference: pref,
    dietLabel: dietMeta.label,
    macroBalance: hasLogged ? balance : undefined,
  };
}
