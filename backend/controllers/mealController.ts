import { Response } from 'express';
import Meal from '../models/Meal';
import Hydration from '../models/Hydration';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import {
  normalizeFoodPreference,
  getDietMeta,
  analyzeMacroBalance,
  isTextDietCompliant,
  selectSmartFallbackMeals,
  buildMacroAwareFallbackSuggestions,
  type FoodPreference,
  type MacroBalanceAnalysis,
} from '../utils/nutritionAdvisor';

// Helper to get start and end of a specific day
const getDayRange = (date: Date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

// @desc    Get daily summary
export const getDailySummary = async (req: AuthRequest, res: Response) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date as string) : new Date();
    const { start, end } = getDayRange(targetDate);

    const meals = await Meal.find({
      userId: req.user._id,
      date: { $gte: start, $lte: end }
    }).lean();

    const user = req.user;

    // Calculate Totals
    const summary = {
      date: start.toISOString().split('T')[0],
      totalCalories: meals.reduce((sum, m) => sum + m.calories, 0),
      totalProtein: meals.reduce((sum, m) => sum + m.protein, 0),
      totalCarbs: meals.reduce((sum, m) => sum + m.carbs, 0),
      totalFats: meals.reduce((sum, m) => sum + m.fats, 0),
      meals: meals
    };

    const goals = user?.goals || { calories: 2000, protein: 150, carbs: 200, fats: 65 };

    res.json({
      status: 'success',
      totalCalories: summary.totalCalories,
      targetCalories: goals.calories,
      protein: summary.totalProtein,
      carbs: summary.totalCarbs,
      fats: summary.totalFats, // Changed from 'fat' to 'fats'
      targetProtein: goals.protein,
      targetCarbs: goals.carbs,
      targetFats: goals.fats, // Changed from 'targetFat' to 'targetFats'
      meals: summary.meals,
      goals,
      progress: {
        calories: (summary.totalCalories / goals.calories) * 100,
        protein: (summary.totalProtein / goals.protein) * 100,
        carbs: (summary.totalCarbs / goals.carbs) * 100,
        fats: (summary.totalFats / goals.fats) * 100
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get weekly summary
export const getWeeklySummary = async (req: AuthRequest, res: Response) => {
  try {
    // Get timezone offset from query parameter (in minutes) or default to 0 (UTC)
    const timezoneOffset = parseInt(req.query.timezoneOffset as string) || 0;
    
    // Create dates adjusted for user's timezone
    const now = new Date();
    const userNow = new Date(now.getTime() - (timezoneOffset * 60000));
    
    const endDate = new Date(userNow);
    endDate.setHours(23, 59, 59, 999);
    
    const startDate = new Date(userNow);
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const meals = await Meal.find({
      userId: req.user._id,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 }).lean();

    const goals = req.user?.goals || { calories: 2000 };

    // Group by Date using user's timezone
    const grouped = meals.reduce((acc: any, meal) => {
      // Convert meal date to user's timezone
      const mealUserDate = new Date(meal.date.getTime() - (timezoneOffset * 60000));
      const dateStr = mealUserDate.toISOString().split('T')[0];
      
      if (!acc[dateStr]) {
        acc[dateStr] = { date: dateStr, calories: 0, protein: 0, carbs: 0, fats: 0 };
      }
      acc[dateStr].calories += meal.calories;
      acc[dateStr].protein += meal.protein;
      acc[dateStr].carbs += meal.carbs;
      acc[dateStr].fats += meal.fats;
      return acc;
    }, {});

    // Fill in missing days using user's timezone
    const weeklyData = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      
      // Convert to user's timezone for display
      const userDate = new Date(d.getTime() - (timezoneOffset * 60000));
      const dateStr = userDate.toISOString().split('T')[0];
      
      const dayData = grouped[dateStr] || { date: dateStr, calories: 0, protein: 0, carbs: 0, fats: 0 };
      
      weeklyData.push({
        date: dateStr,
        pct: Math.min((dayData.calories / goals.calories) * 100, 100),
        calories: dayData.calories,
        protein: dayData.protein,
        carbs: dayData.carbs,
        fats: dayData.fats
      });
    }

    res.json({ status: 'success', weeklyData });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get weekly detailed data
export const getWeeklyDetailed = async (req: AuthRequest, res: Response) => {
  try {
    // Get timezone offset from query parameter (in minutes) or default to 0 (UTC)
    const timezoneOffset = parseInt(req.query.timezoneOffset as string) || 0;
    
    // Create dates adjusted for user's timezone
    const now = new Date();
    const userNow = new Date(now.getTime() - (timezoneOffset * 60000));
    
    const endDate = new Date(userNow);
    endDate.setHours(23, 59, 59, 999);
    
    const startDate = new Date(userNow);
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const meals = await Meal.find({
      userId: req.user._id,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 }).lean();

    const goals = req.user?.goals || { calories: 2000, protein: 150, carbs: 200, fats: 65 };

    // Group meals by date
    const dailyMeals: any = {};
    const weeklyTotals = { calories: 0, protein: 0, carbs: 0, fats: 0 };

    // Initialize all days of the week using user's timezone
    for (let i = 0; i < 7; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      
      // Convert to user's timezone for display
      const userDate = new Date(d.getTime() - (timezoneOffset * 60000));
      const dateStr = userDate.toISOString().split('T')[0];
      const dayName = userDate.toLocaleDateString('en-US', { weekday: 'long' });
      
      // Check if this is today in user's timezone
      const todayStr = userNow.toISOString().split('T')[0];
      
      dailyMeals[dateStr] = {
        date: dateStr,
        dayName,
        meals: [],
        totals: { calories: 0, protein: 0, carbs: 0, fats: 0 },
        isToday: dateStr === todayStr
      };
    }

    // Populate with actual meals
    meals.forEach(meal => {
      // Convert meal date to user's timezone
      const mealUserDate = new Date(meal.date.getTime() - (timezoneOffset * 60000));
      const dateStr = mealUserDate.toISOString().split('T')[0];
      
      if (dailyMeals[dateStr]) {
        dailyMeals[dateStr].meals.push(meal);
        dailyMeals[dateStr].totals.calories += meal.calories;
        dailyMeals[dateStr].totals.protein += meal.protein;
        dailyMeals[dateStr].totals.carbs += meal.carbs;
        dailyMeals[dateStr].totals.fats += meal.fats;

        // Add to weekly totals
        weeklyTotals.calories += meal.calories;
        weeklyTotals.protein += meal.protein;
        weeklyTotals.carbs += meal.carbs;
        weeklyTotals.fats += meal.fats;
      }
    });

    // Convert to array and sort by date
    const weeklyMeals = Object.values(dailyMeals).sort((a: any, b: any) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    res.json({ 
      status: 'success', 
      weeklyMeals,
      weeklyTotals,
      weeklyGoals: {
        calories: goals.calories * 7,
        protein: goals.protein * 7,
        carbs: goals.carbs * 7,
        fats: goals.fats * 7
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Create Meal
export const addMeal = async (req: AuthRequest, res: Response) => {
  try {
    const mealData = {
      ...req.body,
      userId: req.user._id,
      date: req.body.date ? new Date(req.body.date) : new Date(),
      time: req.body.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const meal = await Meal.create(mealData);
    res.status(201).json({ status: 'success', meal });
  } catch (error) {
    res.status(400).json({ status: 'error', message: 'Error creating meal' });
  }
};

// @desc    Update Meal
export const updateMeal = async (req: AuthRequest, res: Response) => {
  try {
    const meal = await Meal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!meal) {
      return res.status(404).json({ status: 'error', message: 'Meal not found' });
    }
    res.json({ status: 'success', meal });
  } catch (error) {
    res.status(400).json({ status: 'error', message: 'Error updating meal' });
  }
};

// @desc    Delete Meal
export const deleteMeal = async (req: AuthRequest, res: Response) => {
  try {
    const meal = await Meal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meal) {
      return res.status(404).json({ status: 'error', message: 'Meal not found' });
    }
    res.json({ status: 'success', message: 'Meal deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Toggle Favorite Meal
export const toggleFavorite = async (req: AuthRequest, res: Response) => {
  try {
    const meal = await Meal.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meal) {
      return res.status(404).json({ status: 'error', message: 'Meal not found' });
    }

    meal.isFavorite = !meal.isFavorite;
    await meal.save();

    res.json({ 
      status: 'success', 
      message: meal.isFavorite ? 'Meal added to favorites' : 'Meal removed from favorites',
      meal 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get Favorite Meals
export const getFavorites = async (req: AuthRequest, res: Response) => {
  try {
    const favorites = await Meal.find({
      userId: req.user._id,
      isFavorite: true
    }).sort({ updatedAt: -1 }).lean();

    res.json({ status: 'success', favorites });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Add Favorite Meal to Log
export const addFavoriteToLog = async (req: AuthRequest, res: Response) => {
  try {
    const { favoriteId, date, time, quantity } = req.body;

    const favoriteMeal = await Meal.findOne({
      _id: favoriteId,
      userId: req.user._id,
      isFavorite: true
    });

    if (!favoriteMeal) {
      return res.status(404).json({ status: 'error', message: 'Favorite meal not found' });
    }

    // Calculate nutritional values based on quantity
    const quantityRatio = (quantity || favoriteMeal.quantity) / favoriteMeal.baseQuantity;
    
    const newMeal = new Meal({
      userId: req.user._id,
      name: favoriteMeal.name,
      date: date ? new Date(date) : new Date(),
      time: time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      calories: Math.round(favoriteMeal.calories * quantityRatio),
      protein: Math.round(favoriteMeal.protein * quantityRatio * 100) / 100,
      carbs: Math.round(favoriteMeal.carbs * quantityRatio * 100) / 100,
      fats: Math.round(favoriteMeal.fats * quantityRatio * 100) / 100,
      micros: {
        fiber: favoriteMeal.micros.fiber ? Math.round(favoriteMeal.micros.fiber * quantityRatio * 100) / 100 : 0,
        sugar: favoriteMeal.micros.sugar ? Math.round(favoriteMeal.micros.sugar * quantityRatio * 100) / 100 : 0,
        sodium: favoriteMeal.micros.sodium ? Math.round(favoriteMeal.micros.sodium * quantityRatio * 100) / 100 : 0,
        cholesterol: favoriteMeal.micros.cholesterol ? Math.round(favoriteMeal.micros.cholesterol * quantityRatio * 100) / 100 : 0,
        vitA: favoriteMeal.micros.vitA ? Math.round(favoriteMeal.micros.vitA * quantityRatio * 100) / 100 : 0,
        vitC: favoriteMeal.micros.vitC ? Math.round(favoriteMeal.micros.vitC * quantityRatio * 100) / 100 : 0,
        iron: favoriteMeal.micros.iron ? Math.round(favoriteMeal.micros.iron * quantityRatio * 100) / 100 : 0,
        calcium: favoriteMeal.micros.calcium ? Math.round(favoriteMeal.micros.calcium * quantityRatio * 100) / 100 : 0
      },
      baseQuantity: favoriteMeal.baseQuantity,
      quantity: quantity || favoriteMeal.quantity,
      quantityType: favoriteMeal.quantityType || 'weight',
      isFavorite: false // New log entry is not a favorite by default
    });

    await newMeal.save();

    res.status(201).json({ 
      status: 'success', 
      message: 'Favorite meal added to log',
      meal: newMeal 
    });
  } catch (error) {
    res.status(400).json({ status: 'error', message: 'Error adding favorite to log' });
  }
};

// @desc    Get meal history with pagination
export const getMealHistory = async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const page = parseInt(req.query.page as string) || 1;
    const skip = (page - 1) * limit;

    const [meals, totalMeals] = await Promise.all([
      Meal.find({
        userId: req.user._id
      })
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Meal.countDocuments({ userId: req.user._id }),
    ]);

    res.json({
      status: 'success',
      meals,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalMeals / limit),
        totalMeals,
        hasNext: skip + limit < totalMeals,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// @desc    Get daily entries (days with meals)
export const getDailyEntries = async (req: AuthRequest, res: Response) => {
  try {
    const meals = await Meal.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$date" }
          },
          date: { $first: { $dateToString: { format: "%Y-%m-%d", date: "$date" } } },
          mealCount: { $sum: 1 },
          totalCalories: { $sum: "$calories" },
          totalProtein: { $sum: "$protein" },
          totalCarbs: { $sum: "$carbs" },
          totalFats: { $sum: "$fats" }
        }
      },
      { $sort: { date: -1 } },
      { $limit: 30 } // Last 30 days with meals
    ]);

    res.json({
      status: 'success',
      dailyEntries: meals
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

function enforceMealComplianceAndBalance(
  aiMeals: any[],
  foodPref: FoodPreference,
  balance: MacroBalanceAnalysis
) {
  const { protein, carbs, fats } = balance.macros;
  const hasNeeded = balance.neededMacros.length > 0;

  const filtered = (aiMeals || []).filter((meal) => {
    if (!meal?.name) return false;
    const text = `${meal.name} ${meal.description || ''}`;
    if (!isTextDietCompliant(text, foodPref)) return false;

    if (hasNeeded) {
      if (protein.status === 'full' && meal.protein > Math.max(18, protein.remaining + 8)) {
        return false;
      }
      if (carbs.status === 'full' && meal.carbs > Math.max(22, carbs.remaining + 10)) {
        return false;
      }
      if (fats.status === 'full' && meal.fats > Math.max(14, fats.remaining + 6)) {
        return false;
      }
    }
    return true;
  });

  if (filtered.length >= 2) {
    return filtered.slice(0, 3);
  }

  // Top up with curated diet-compliant, macro-matched fallback meals (no duplicates)
  const fallbackMeals = selectSmartFallbackMeals(foodPref, balance, 3);
  const seen = new Set(filtered.map((m) => m.name.toLowerCase()));
  const combined = [...filtered];
  for (const fb of fallbackMeals) {
    if (!seen.has(fb.name.toLowerCase())) {
      combined.push(fb);
      seen.add(fb.name.toLowerCase());
    }
    if (combined.length >= 3) break;
  }
  return combined;
}

function buildMacroPromptSection(balance: MacroBalanceAnalysis): string {
  const { protein, carbs, fats } = balance.macros;
  const statusTag = (status: string) =>
    status === 'full' ? 'NEAR-FULL / LIMIT' : status === 'low-needed' ? 'MODERATE ROOM' : 'LOW / PRIORITY';

  return `Today's Intake & Remaining Macro Analysis:
- Calories: ${balance.calories.eaten}/${balance.calories.target} kcal (${balance.calories.remaining} kcal remaining, ${balance.calories.percentConsumed}%)
- Protein: ${protein.eaten}g/${protein.target}g (${protein.remaining}g remaining, ${protein.percentConsumed}% done) -> [${statusTag(protein.status)}]
- Carbs: ${carbs.eaten}g/${carbs.target}g (${carbs.remaining}g remaining, ${carbs.percentConsumed}% done) -> [${statusTag(carbs.status)}]
- Fats: ${fats.eaten}g/${fats.target}g (${fats.remaining}g remaining, ${fats.percentConsumed}% done) -> [${statusTag(fats.status)}]

Remaining Macro Calorie Split Target: ~${balance.targetRatios.proteinPct}% Protein / ~${balance.targetRatios.carbsPct}% Carbs / ~${balance.targetRatios.fatsPct}% Fats

Recommended Meal Strategy: ${balance.focusLabel}
DIRECTIVE: ${balance.focusDirective}`;
}

// @desc    Get AI-powered nutrition suggestions
export const getAISuggestions = async (req: AuthRequest, res: Response) => {
  try {
    const { type } = req.query; // 'today', 'weekly', or 'overall'
    const { mealAIService } = await import('../services/mealAIService');

    const user = req.user;
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    const foodPref = normalizeFoodPreference(user.profile?.foodPreference);
    const dietMeta = getDietMeta(foodPref);
    const goals = user.goals || { calories: 2000, protein: 150, carbs: 200, fats: 65 };

    let suggestions: any = {};

    if (type === 'today') {
      const today = new Date();
      const { start, end } = getDayRange(today);

      const meals = await Meal.find({
        userId: req.user._id,
        date: { $gte: start, $lte: end }
      }).lean();

      const totals = {
        calories: meals.reduce((sum, m) => sum + (m.calories || 0), 0),
        protein: meals.reduce((sum, m) => sum + (m.protein || 0), 0),
        carbs: meals.reduce((sum, m) => sum + (m.carbs || 0), 0),
        fats: meals.reduce((sum, m) => sum + (m.fats || 0), 0),
      };

      const balance = analyzeMacroBalance(totals, goals);

      const prompt = `You are a precision nutrition expert AI. Analyze today's exact remaining macros and recommend meals that FILL THE GAPS rather than defaulting to high-protein fitness meals.

User Profile:
- Weight: ${user.profile?.weight || 'Not specified'}kg
- Height: ${user.profile?.height || 'Not specified'}cm
- Goal: ${user.profile?.goal || 'general fitness'}
- Diet Preference: ${dietMeta.label} (${dietMeta.key})
- STRICT DIET RULE: ${dietMeta.strictRule}
- Good ${dietMeta.label} food options: ${dietMeta.examples}

${buildMacroPromptSection(balance)}

Meals logged today: ${meals.length}

CRITICAL RULES (MUST FOLLOW):
1. Do NOT blindly recommend high-protein meals! Match the meal macros to the REMAINING macro ratios above.
   - If carbs are almost full and protein is low -> recommend high-protein, low-carb meals.
   - If protein is almost full and carbs/fats are low -> recommend carb- and healthy-fat-rich meals that are LOW in protein.
   - If fats are almost full -> keep fats low and prioritize the remaining macros.
   - If targets are already met -> suggest hydration and only very light low-calorie options.
2. EVERY recommendation and EVERY meal suggestion MUST strictly follow the ${dietMeta.label} diet. NEVER include: ${dietMeta.forbiddenSummary}.
3. Keep each suggested meal's calories and macros realistic and proportional to the remaining budget.

Provide:
1. A brief summary (2-3 sentences) highlighting which macros are nearly full vs still low
2. 3-4 specific, actionable recommendations for the rest of today (strictly ${dietMeta.label})
3. 3 meal suggestions whose macros match the remaining macro gaps (strictly ${dietMeta.label})

Format your response EXACTLY as:
SUMMARY: [your summary]
RECOMMENDATIONS:
- [recommendation 1]
- [recommendation 2]
- [recommendation 3]
MEALS:
[Meal Name]|[Description]|[Calories number only]|[Protein grams only]|[Carbs grams only]|[Fats grams only]`;

      if (mealAIService.isGeminiAvailable && mealAIService.model) {
        try {
          const aiResponse = await mealAIService.model.generateContent(prompt);
          const responseText = aiResponse.response.text();
          const parsed = parseAISuggestions(responseText);
          const safeRecommendations = (parsed.recommendations || []).filter((r: string) =>
            isTextDietCompliant(r, foodPref)
          );
          const fallback = buildMacroAwareFallbackSuggestions('today', foodPref, totals, goals);

          suggestions = {
            summary: parsed.summary || fallback.summary,
            recommendations:
              safeRecommendations.length > 0 ? safeRecommendations : fallback.recommendations,
            mealSuggestions: enforceMealComplianceAndBalance(
              parsed.mealSuggestions,
              foodPref,
              balance
            ),
            dietPreference: foodPref,
            dietLabel: dietMeta.label,
            macroBalance: balance,
          };
        } catch (geminiError) {
          console.error('Gemini API error for today insights, using fallback:', geminiError);
          suggestions = buildMacroAwareFallbackSuggestions('today', foodPref, totals, goals);
        }
      } else {
        console.warn('Gemini not available, using fallback for today insights');
        suggestions = buildMacroAwareFallbackSuggestions('today', foodPref, totals, goals);
      }

    } else if (type === 'weekly' || type === 'overall') {
      const days = type === 'weekly' ? 7 : 30;
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - (days - 1));
      startDate.setHours(0, 0, 0, 0);

      const meals = await Meal.find({
        userId: req.user._id,
        date: { $gte: startDate, $lte: endDate }
      }).lean();

      const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
      const totalProtein = meals.reduce((sum, m) => sum + (m.protein || 0), 0);
      const totalCarbs = meals.reduce((sum, m) => sum + (m.carbs || 0), 0);
      const totalFats = meals.reduce((sum, m) => sum + (m.fats || 0), 0);

      const avgTotals = {
        calories: Math.round(totalCalories / days),
        protein: Math.round(totalProtein / days),
        carbs: Math.round(totalCarbs / days),
        fats: Math.round(totalFats / days),
      };

      const avgBalance = analyzeMacroBalance(avgTotals, goals);
      const daysWithMeals = new Set(meals.map((m) => new Date(m.date).toISOString().split('T')[0])).size;

      const prompt = `You are a nutrition expert AI. Analyze the last ${days} days of eating patterns and provide balanced macro insights.

User Profile:
- Weight: ${user.profile?.weight || 'Not specified'}kg
- Height: ${user.profile?.height || 'Not specified'}cm
- Goal: ${user.profile?.goal || 'general fitness'}
- Diet Preference: ${dietMeta.label} (${dietMeta.key})
- STRICT DIET RULE: ${dietMeta.strictRule}

${days}-Day Daily Averages vs Targets:
- Calories: ${avgTotals.calories}/${goals.calories} (${avgBalance.calories.percentConsumed}%)
- Protein: ${avgTotals.protein}g/${goals.protein}g (${avgBalance.macros.protein.percentConsumed}%)
- Carbs: ${avgTotals.carbs}g/${goals.carbs}g (${avgBalance.macros.carbs.percentConsumed}%)
- Fats: ${avgTotals.fats}g/${goals.fats}g (${avgBalance.macros.fats.percentConsumed}%)

Total meals logged: ${meals.length} across ${daysWithMeals} day(s).

IMPORTANT RULES:
1. Analyze ALL three macros fairly — do NOT default to "eat more protein" unless protein actually has the biggest shortfall compared to carbs and fats.
2. Any food examples or suggestions MUST strictly follow the ${dietMeta.label} diet. NEVER suggest: ${dietMeta.forbiddenSummary}.

Provide:
1. A concise summary (${type === 'weekly' ? '3-4' : '4-5'} sentences) highlighting which macros are consistently low vs on-target or high
2. ${type === 'weekly' ? '4-5' : '5-6'} actionable improvement suggestions strictly respecting the ${dietMeta.label} diet

Format your response as:
SUMMARY: [your summary]
RECOMMENDATIONS:
- [recommendation 1]
- [recommendation 2]
- [recommendation 3]
- [recommendation 4]`;

      if (mealAIService.isGeminiAvailable && mealAIService.model) {
        try {
          const aiResponse = await mealAIService.model.generateContent(prompt);
          const responseText = aiResponse.response.text();
          const parsed = parseAISuggestions(responseText);
          const safeRecommendations = (parsed.recommendations || []).filter((r: string) =>
            isTextDietCompliant(r, foodPref)
          );
          const fallback = buildMacroAwareFallbackSuggestions(type, foodPref, avgTotals, goals);

          suggestions = {
            summary: parsed.summary || fallback.summary,
            recommendations:
              safeRecommendations.length > 0 ? safeRecommendations : fallback.recommendations,
            mealSuggestions: [],
            dietPreference: foodPref,
            dietLabel: dietMeta.label,
            macroBalance: avgTotals.calories > 0 ? avgBalance : undefined,
          };
        } catch (geminiError) {
          console.error(`Gemini API error for ${type} insights, using fallback:`, geminiError);
          suggestions = buildMacroAwareFallbackSuggestions(type, foodPref, avgTotals, goals);
        }
      } else {
        console.warn(`Gemini not available, using fallback for ${type} insights`);
        suggestions = buildMacroAwareFallbackSuggestions(type, foodPref, avgTotals, goals);
      }
    } else {
      suggestions = buildMacroAwareFallbackSuggestions('overall', foodPref, {}, goals);
    }

    res.json({
      status: 'success',
      suggestions
    });

  } catch (error: any) {
    console.error('AI Suggestions Error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate AI suggestions',
      suggestions: {
        error: 'AI service is currently unavailable. Please try again later.'
      }
    });
  }
};

function parseMacroNumber(raw?: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^\d.]/g, '');
  const val = parseFloat(cleaned);
  return Number.isFinite(val) ? Math.round(val) : 0;
}

// Helper function to parse AI response
function parseAISuggestions(responseText: string): any {
  const result: any = {
    summary: '',
    recommendations: [],
    mealSuggestions: []
  };

  // Extract summary
  const summaryMatch = responseText.match(/SUMMARY:\s*(.+?)(?=RECOMMENDATIONS:|MEALS:|$)/s);
  if (summaryMatch) {
    result.summary = summaryMatch[1].trim();
  }

  // Extract recommendations
  const recommendationsMatch = responseText.match(/RECOMMENDATIONS:\s*(.+?)(?=MEALS:|$)/s);
  if (recommendationsMatch) {
    const recommendations = recommendationsMatch[1]
      .split('\n')
      .filter(line => line.trim().startsWith('-'))
      .map(line => line.replace(/^-\s*/, '').trim())
      .filter(Boolean);
    result.recommendations = recommendations;
  }

  // Extract meal suggestions
  const mealsMatch = responseText.match(/MEALS:\s*(.+?)$/s);
  if (mealsMatch) {
    const mealLines = mealsMatch[1].split('\n').filter(line => line.includes('|'));
    result.mealSuggestions = mealLines.map(line => {
      const parts = line.split('|').map(p => p.trim());
      if (parts.length >= 6) {
        return {
          name: parts[0].replace(/^[-*•\d.]+\s*/, '').trim(),
          description: parts[1],
          calories: parseMacroNumber(parts[2]),
          protein: parseMacroNumber(parts[3]),
          carbs: parseMacroNumber(parts[4]),
          fats: parseMacroNumber(parts[5])
        };
      }
      return null;
    }).filter(Boolean);
  }

  return result;
}
