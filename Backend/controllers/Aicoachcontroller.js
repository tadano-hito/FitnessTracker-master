import {
  PAKISTANI_FOODS,
  searchFoods,
  generateMealPlan,
  LIFESTYLES,
  FOOD_CATEGORIES,
} from '../data/pakistaniFoods.js'

// ─────────────────────────────────────────────────────────────
//  DAILY TIPS — Pakistani-specific, rotates by day of year
// ─────────────────────────────────────────────────────────────
const DAILY_TIPS = [
  { tip: 'Replace white chawal with brown rice to cut ~40 kcal per katori and add more fiber.', category: 'carbs', emoji: '🍚' },
  { tip: 'Chicken tikka has more protein per calorie than biryani. 2 pieces = 220 kcal, 30g protein.', category: 'protein', emoji: '🍢' },
  { tip: 'Adding palak to gosht cuts fat absorption and adds iron, calcium, and folate.', category: 'nutrients', emoji: '🥬' },
  { tip: 'Dahi after a heavy meal aids digestion. 1 katori = only 100 kcal with 8g protein.', category: 'digestion', emoji: '🥣' },
  { tip: 'Green tea before meals can reduce appetite. Zero calories, packed with antioxidants.', category: 'weight-loss', emoji: '🍵' },
  { tip: 'Grilled chicken breast has 31g protein per 100g. The best protein-per-rupee in Pakistan.', category: 'protein', emoji: '🍗' },
  { tip: 'Roasted chana is the perfect Pakistani snack — 100 kcal, 6g protein, no cooking needed.', category: 'snacks', emoji: '🟤' },
  { tip: 'Khichdi is underrated. It\'s a complete protein meal with daal + rice combined.', category: 'carbs', emoji: '🍲' },
  { tip: 'Drinking 500ml water before a meal reduces how much you eat by up to 13%.', category: 'hydration', emoji: '💧' },
  { tip: 'Lauki and tori are among the lowest-calorie sabzi options — under 80 kcal per katori.', category: 'weight-loss', emoji: '🥒' },
  { tip: 'Eggs are the most affordable high-protein food in Pakistan. 1 egg = 78 kcal, 6g protein.', category: 'protein', emoji: '🥚' },
  { tip: 'Seekh kabab is a fantastic diet food — 200 kcal for 2, with 22g protein and low carbs.', category: 'diet', emoji: '🍡' },
  { tip: 'Dates before gym give quick energy. But limit to 3-4 — each date is about 27 kcal.', category: 'gym', emoji: '🟫' },
  { tip: 'The oil in tarka adds up fast. Reducing tarka oil by half saves 100+ kcal per meal.', category: 'cooking', emoji: '🫕' },
  { tip: 'Palak chicken is one of the best weight-loss curries — high protein, high iron, lower fat.', category: 'diet', emoji: '🥬' },
  { tip: 'Moong daal is easier to digest than chana daal. Good for recovery days after hard workouts.', category: 'recovery', emoji: '🟡' },
  { tip: 'Guava (amrood) has more Vitamin C than an orange, only 68 kcal, and 2.6g protein.', category: 'fruits', emoji: '🍈' },
  { tip: 'Black coffee before a workout increases fat burning by up to 10%. Zero calories.', category: 'gym', emoji: '☕' },
  { tip: 'Yakhni soup is the ultimate recovery meal — light, protein-rich, and anti-inflammatory.', category: 'recovery', emoji: '🍲' },
  { tip: 'Rajma is a complete protein source when eaten with rice. High fiber keeps you full longer.', category: 'protein', emoji: '🫘' },
  { tip: 'Eating slowly gives your brain time to register fullness. Put the phone down while eating!', category: 'habits', emoji: '⏱️' },
  { tip: 'Salted lassi is better than sweet lassi for diet — saves ~80 kcal and less sugar.', category: 'drinks', emoji: '🥛' },
  { tip: 'Prawn masala has 28g protein per plate at only 240 kcal. Karachi ka hidden gem for gains.', category: 'protein', emoji: '🦐' },
  { tip: 'Brown bread + 2 eggs for breakfast = 300 kcal, 20g protein. Perfect start to the day.', category: 'breakfast', emoji: '🍳' },
  { tip: 'Greek yogurt has 17g protein per 150g — more than most dal servings. Great before bed.', category: 'protein', emoji: '🥛' },
  { tip: 'Oats + banana is the most underrated Pakistani gym breakfast. 288 kcal, 8.5g protein.', category: 'gym', emoji: '🥣' },
  { tip: 'Baingan bharta is only 140 kcal per katori but incredibly filling due to high fiber.', category: 'diet', emoji: '🍆' },
  { tip: 'Watermelon is 92% water. Perfect post-workout hydration with almost no calories.', category: 'hydration', emoji: '🍉' },
  { tip: 'Chapati has fewer calories than naan. 1 medium roti = 150 kcal vs 262 kcal for naan.', category: 'carbs', emoji: '🫓' },
  { tip: 'Post-workout: eat protein within 30 minutes. Dahi, boiled eggs, or chicken tikka work great.', category: 'gym', emoji: '💪' },
]

export const getDailyTip = (_req, res) => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  const tip = DAILY_TIPS[dayOfYear % DAILY_TIPS.length]
  return res.json({ success: true, data: tip })
}

export const getAllTips = (_req, res) => {
  return res.json({ success: true, data: DAILY_TIPS })
}

// ─────────────────────────────────────────────────────────────
//  FOOD COMPARATOR
//  GET /api/ai-coach/compare?a=chicken_tikka&b=chicken_biryani
// ─────────────────────────────────────────────────────────────
export const compareFoods = (req, res) => {
  const { a, b } = req.query
  if (!a || !b) {
    return res.status(400).json({ success: false, message: 'Provide ?a=food_id&b=food_id' })
  }

  const foodA = PAKISTANI_FOODS.find(f => f.id === a || f.name.toLowerCase().includes(a.toLowerCase()))
  const foodB = PAKISTANI_FOODS.find(f => f.id === b || f.name.toLowerCase().includes(b.toLowerCase()))

  if (!foodA || !foodB) {
    return res.status(404).json({
      success: false,
      message: `Food not found: ${!foodA ? a : b}`,
    })
  }

  // Use first serving for comparison
  const srvA = foodA.servings[0]
  const srvB = foodB.servings[0]

  const winner = (key) => {
    if (key === 'calories') return srvA.calories < srvB.calories ? 'a' : 'b'
    if (key === 'protein')  return srvA.protein  > srvB.protein  ? 'a' : 'b'
    if (key === 'carbs')    return srvA.carbs    < srvB.carbs    ? 'a' : 'b'
    if (key === 'fats')     return srvA.fats     < srvB.fats     ? 'a' : 'b'
    return 'tie'
  }

  const verdict = () => {
    const aScore =
      (srvA.protein > srvB.protein  ? 1 : 0) +
      (srvA.calories < srvB.calories ? 1 : 0) +
      (srvA.fats < srvB.fats         ? 1 : 0)
    const bScore =
      (srvB.protein > srvA.protein  ? 1 : 0) +
      (srvB.calories < srvA.calories ? 1 : 0) +
      (srvB.fats < srvA.fats         ? 1 : 0)

    if (aScore > bScore) return { winner: foodA.name, loser: foodB.name, reason: 'more protein, fewer calories' }
    if (bScore > aScore) return { winner: foodB.name, loser: foodA.name, reason: 'more protein, fewer calories' }
    return { winner: 'tie', loser: null, reason: 'both are nutritionally similar' }
  }

  return res.json({
    success: true,
    data: {
      foodA: { ...foodA, serving: srvA },
      foodB: { ...foodB, serving: srvB },
      comparison: {
        calories: { winner: winner('calories'), a: srvA.calories, b: srvB.calories, unit: 'kcal', lowerIsBetter: true },
        protein:  { winner: winner('protein'),  a: srvA.protein,  b: srvB.protein,  unit: 'g',    lowerIsBetter: false },
        carbs:    { winner: winner('carbs'),    a: srvA.carbs,    b: srvB.carbs,    unit: 'g',    lowerIsBetter: true },
        fats:     { winner: winner('fats'),     a: srvA.fats,     b: srvB.fats,     unit: 'g',    lowerIsBetter: true },
      },
      verdict: verdict(),
    },
  })
}

// ─────────────────────────────────────────────────────────────
//  GOAL-BASED FOOD SUGGESTIONS
//  GET /api/ai-coach/suggestions?goal=lose&limit=12
// ─────────────────────────────────────────────────────────────
export const getGoalSuggestions = (req, res) => {
  const { goal = 'maintain', limit = 12, meal = '' } = req.query

  let foods = [...PAKISTANI_FOODS]

  if (goal === 'lose') {
    const AVOID = new Set([
      'paya','nihari','haleem','chicken_haleem','beef_karahi','chicken_qorma',
      'aloo_paratha','plain_paratha','halwa_puri','chicken_biryani','beef_biryani',
      'sindhi_biryani','kabuli_pulao','katakat','zinger_burger','shawarma',
      'masala_fries','chicken_tikka_pizza','margherita_pizza','chicken_fried_rice',
      'chicken_chow_mein','chicken_manchurian','gulab_jamun','ras_malai','jalebi',
      'barfi','laddu','suji_halwa','gajar_halwa','zarda','shahi_tukray',
      'chocolate_cake','brownie','kunafa','donut','chocolate_shake','banana_shake',
      'sajji','qeema_paratha','dry_fruit_milkshake',
    ])
    foods = foods.filter(f =>
      !AVOID.has(f.id) && (
        f.tags.includes('diet') ||
        f.category === 'Diet Meals' ||
        f.category === 'Fruits' ||
        f.category === 'Healthy Snacks' ||
        f.gymFriendly === true
      )
    )
    foods.sort((a, b) => a.servings[0].calories - b.servings[0].calories)
  }

  else if (goal === 'gain') {
    foods = foods.filter(f =>
      f.gymFriendly === true ||
      f.tags.includes('high-protein') ||
      f.category === 'Gym Foods'
    )
    foods.sort((a, b) => b.servings[0].protein - a.servings[0].protein)
  }

  else {
    foods.sort((a, b) => b.servings[0].protein - a.servings[0].protein)
  }

  if (meal) {
    foods = foods.filter(f => f.tags.includes(meal.toLowerCase()))
  }

  return res.json({
    success: true,
    data: foods.slice(0, parseInt(limit)),
    goal,
    count: Math.min(foods.length, parseInt(limit)),
  })
}

// ─────────────────────────────────────────────────────────────
//  FOOD ANALYZER
//  POST /api/ai-coach/analyze
//  Body: { foodIds: ['chicken_tikka', 'chapati', 'dahi'] }
//        OR { query: 'I had 2 roti, daal, and dahi' }
// ─────────────────────────────────────────────────────────────
export const analyzeMeal = (req, res) => {
  const { foodIds = [], query = '' } = req.body

  let foundFoods = []

  // If foodIds provided, look them up directly
  if (foodIds.length > 0) {
    foundFoods = foodIds.map(id => {
      const food = PAKISTANI_FOODS.find(f => f.id === id || f.name.toLowerCase().includes(id.toLowerCase()))
      return food ? { food, serving: food.servings[0] } : null
    }).filter(Boolean)
  }

  // If query string, extract food names via keyword matching
  else if (query) {
    const words = query.toLowerCase().split(/[\s,+]+/)
    PAKISTANI_FOODS.forEach(food => {
      const nameWords = food.name.toLowerCase().split(' ')
      const matched = nameWords.some(w => words.some(q => q.length > 2 && w.includes(q)))
      if (matched) foundFoods.push({ food, serving: food.servings[0] })
    })
  }

  if (foundFoods.length === 0) {
    return res.json({
      success: true,
      data: null,
      message: 'No matching foods found in our database.',
    })
  }

  const totals = foundFoods.reduce((acc, { serving }) => {
    acc.calories += serving.calories
    acc.protein  += serving.protein
    acc.carbs    += serving.carbs
    acc.fats     += serving.fats
    return acc
  }, { calories: 0, protein: 0, carbs: 0, fats: 0 })

  // Rating logic
  const proteinRatio = totals.protein / (totals.calories / 100) // protein per 100 kcal
  const rating =
    proteinRatio >= 15 ? { label: 'Excellent', emoji: '🏆', color: '#4ade80' } :
    proteinRatio >= 10 ? { label: 'Good',      emoji: '✅', color: '#86efac' } :
    proteinRatio >= 6  ? { label: 'Average',   emoji: '⚠️', color: '#facc15' } :
                         { label: 'High Carb', emoji: '🔴', color: '#f87171' }

  const advice = []
  if (totals.protein < 20) advice.push('Add a protein source — boiled egg, dahi, or chicken tikka')
  if (totals.calories > 800) advice.push('This is a heavy meal — keep your next meal light')
  if (totals.carbs > 80)   advice.push('High in carbs — pair with a walk or light activity')
  if (totals.fats > 40)    advice.push('High in fats — avoid frying your next meal')
  if (advice.length === 0) advice.push('Well balanced meal! Keep it up 💪')

  return res.json({
    success: true,
    data: {
      foods: foundFoods.map(({ food, serving }) => ({
        name: food.name,
        emoji: food.emoji,
        calories: serving.calories,
        protein: serving.protein,
        carbs: serving.carbs,
        fats: serving.fats,
        serving: serving.label,
      })),
      totals: {
        calories: Math.round(totals.calories),
        protein:  Math.round(totals.protein),
        carbs:    Math.round(totals.carbs),
        fats:     Math.round(totals.fats),
      },
      rating,
      advice,
    },
  })
}

// ─────────────────────────────────────────────────────────────
//  SMART CHAT RESPONSE
//  POST /api/ai-coach/chat
//  Body: { message, goal, lifestyle, calorieGoal, todayCalories }
// ─────────────────────────────────────────────────────────────

const INTENTS = [
  { id: 'post_workout',  patterns: ['gym ke baad','after gym','post workout','workout ke baad','exercise ke baad','training ke baad'] },
  { id: 'pre_workout',   patterns: ['gym se pehle','before gym','pre workout','workout se pehle'] },
  { id: 'weight_loss',   patterns: ['weight loss','lose weight','wajan kam','slim','diet','motapa','fat loss','wazan ghata'] },
  { id: 'muscle_gain',   patterns: ['muscle','gain weight','bulk','mass','protein','muscles','gym','strength'] },
  { id: 'breakfast',     patterns: ['breakfast','subah','nashta','morning','subha'] },
  { id: 'lunch',         patterns: ['lunch','dopahar','afternoon','khana'] },
  { id: 'dinner',        patterns: ['dinner','raat','night','sham'] },
  { id: 'snacks',        patterns: ['snack','bhook','hungry','craving','kuch khana'] },
  { id: 'high_protein',  patterns: ['protein','high protein','protein wala','protein rich'] },
  { id: 'low_calorie',   patterns: ['low calorie','kam calorie','light','halka','less calories'] },
  { id: 'calorie_check', patterns: ['kitni calories','how many calories','calories mein','kcal','calorie count'] },
  { id: 'compare',       patterns: ['better hai','vs','versus','compare','kaunsa','konsa','which is','farq'] },
  { id: 'today_status',  patterns: ['aaj','today','abhi tak','so far','remaining','kitna bacha'] },
  { id: 'tips',          patterns: ['tip','advice','suggestion','batao','help','guide'] },
]

function detectIntent(msg) {
  const lower = msg.toLowerCase()
  for (const intent of INTENTS) {
    if (intent.patterns.some(p => lower.includes(p))) return intent.id
  }
  return 'general'
}

function getTopFoods(filter, limit = 4) {
  return PAKISTANI_FOODS
    .filter(filter)
    .slice(0, limit)
    .map(f => `${f.emoji} **${f.name}** — ${f.servings[0].calories} kcal, ${f.servings[0].protein}g protein (${f.servings[0].label})`)
    .join('\n')
}

export const chatWithCoach = (req, res) => {
  const {
    message = '',
    goal = 'maintain',
    lifestyle = 'student',
    calorieGoal = 2000,
    todayCalories = 0,
  } = req.body

  if (!message.trim()) {
    return res.status(400).json({ success: false, message: 'Message is required' })
  }

  const intent      = detectIntent(message)
  const remaining   = Math.max(0, calorieGoal - todayCalories)
  const pct         = Math.round((todayCalories / calorieGoal) * 100)

  let response = ''
  let suggestedFoods = []
  let quickReplies = []

  switch (intent) {

    case 'post_workout':
      response = `💪 **Post-Workout Meal Suggestions**\n\nAfter training, eat within 30 minutes. You need protein to repair muscles and carbs to refill energy.\n\nBest options right now:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.gymFriendly && (f.tags.includes('high-protein') || f.tags.includes('gym-friendly')))
        .slice(0, 5)
      quickReplies = ['Show breakfast options', 'Calculate my macros', 'How much protein do I need?']
      break

    case 'pre_workout':
      response = `⚡ **Pre-Workout Meal Suggestions**\n\nEat 1-2 hours before training. Focus on carbs for energy + moderate protein. Avoid heavy fats.\n\nGood pre-workout options:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => (f.tags.includes('breakfast') || f.tags.includes('snacks')) &&
                     f.servings[0].calories < 400)
        .slice(0, 5)
      quickReplies = ['Post-workout meal?', 'High protein options', 'Today\'s meal plan']
      break

    case 'weight_loss':
      response = `🎯 **Weight Loss — Pakistani Style**\n\nYou don't need to starve. Smart choices make the difference. Based on your ${goal} goal, here are your best options:\n\n**Avoid:** Biryani, Nihari, Halwa Puri, heavy tarka\n**Eat:** These foods instead:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.tags.includes('diet') || f.category === 'Diet Meals')
        .sort((a, b) => a.servings[0].calories - b.servings[0].calories)
        .slice(0, 5)
      quickReplies = ['Show low calorie meals', 'Generate meal plan', 'What can I eat for dinner?']
      break

    case 'muscle_gain':
      response = `💪 **Muscle Gain — Pakistani Foods**\n\nHigh protein + calorie surplus is the key. Here are your best Pakistani muscle-building foods:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.gymFriendly && f.tags.includes('high-protein'))
        .sort((a, b) => b.servings[0].protein - a.servings[0].protein)
        .slice(0, 5)
      quickReplies = ['Post-workout meal?', 'Show bulking options', 'How many calories for gain?']
      break

    case 'breakfast':
      response = `🌅 **Breakfast Suggestions**\n\n${goal === 'lose' ? 'For weight loss, keep breakfast under 500 kcal with good protein.' : goal === 'gain' ? 'For muscle gain, aim for 600-900 kcal breakfast with 25g+ protein.' : 'A balanced breakfast sets the tone for your day.'}\n\nBest options:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.tags.includes('breakfast') &&
          (goal === 'lose' ? (f.tags.includes('diet') || f.gymFriendly) : true))
        .slice(0, 5)
      quickReplies = ['Lunch suggestions?', 'High protein breakfast', 'Meal plan for today']
      break

    case 'lunch':
      response = `☀️ **Lunch Suggestions**\n\n${remaining > 0 ? `You have ${remaining} kcal remaining today (${pct}% of goal used).` : 'You\'ve hit your calorie goal!'}\n\nGood lunch choices:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.tags.includes('lunch') &&
          (goal === 'lose' ? (f.tags.includes('diet') || f.category === 'Diet Meals') : true))
        .slice(0, 5)
      quickReplies = ['Dinner suggestions?', 'Low calorie lunch', 'Check remaining calories']
      break

    case 'dinner':
      response = `🌙 **Dinner Suggestions**\n\n${remaining > 0
        ? `You have ${remaining} kcal remaining. ${remaining < 400 ? 'Keep dinner light tonight.' : 'You have room for a proper meal.'}`
        : '⚠️ You\'ve already hit your calorie goal — keep dinner very light.'}\n\nBest dinner options:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.tags.includes('dinner') &&
          (goal === 'lose' ? f.servings[0].calories < 500 : true))
        .slice(0, 5)
      quickReplies = ['Light dinner options', 'Check today\'s calories', 'Post-dinner snack?']
      break

    case 'snacks':
      response = `🍎 **Snack Suggestions**\n\n${remaining > 0
        ? `${remaining} kcal remaining — ${remaining < 200 ? 'something small only.' : 'you have room for a decent snack.'}`
        : 'You\'ve hit your goal — opt for water or green tea instead.'}\n\nHealthy Pakistani snacks:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => (f.tags.includes('snacks') || f.category === 'Healthy Snacks' || f.category === 'Fruits') &&
                     f.servings[0].calories < 250)
        .slice(0, 5)
      quickReplies = ['Fruits available?', 'High protein snack', 'How many calories in dates?']
      break

    case 'high_protein':
      response = `💪 **High Protein Pakistani Foods**\n\nRanked by protein content per serving:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.tags.includes('high-protein') || f.gymFriendly)
        .sort((a, b) => b.servings[0].protein - a.servings[0].protein)
        .slice(0, 6)
      quickReplies = ['Post-workout meal?', 'Protein for weight loss?', 'Gym meal plan']
      break

    case 'low_calorie':
      response = `⚡ **Low Calorie Pakistani Foods**\n\nAll under 200 kcal per serving, ranked from lightest:`
      suggestedFoods = PAKISTANI_FOODS
        .filter(f => f.servings[0].calories < 200)
        .sort((a, b) => a.servings[0].calories - b.servings[0].calories)
        .slice(0, 6)
      quickReplies = ['Diet meal plan?', 'Weight loss tips', 'What\'s for dinner?']
      break

    case 'today_status':
      const statusEmoji = pct >= 100 ? '🔴' : pct >= 80 ? '🟡' : '🟢'
      response = `${statusEmoji} **Today's Status**\n\n` +
        `• Consumed: **${todayCalories} kcal** (${pct}% of ${calorieGoal} goal)\n` +
        `• Remaining: **${remaining} kcal**\n\n` +
        (pct >= 100
          ? '✅ Goal reached! Stick to water, green tea, and light snacks for the rest of the day.'
          : pct >= 80
          ? `Almost there! You have ${remaining} kcal left — ${remaining < 300 ? 'a light snack or soup is perfect.' : 'have a light dinner.'}`
          : `You still have ${remaining} kcal — ${remaining > 600 ? 'eat a proper meal.' : 'have something light.'}`)
      suggestedFoods = remaining < 300
        ? PAKISTANI_FOODS.filter(f => f.servings[0].calories < 150 && f.tags.includes('snacks')).slice(0, 3)
        : PAKISTANI_FOODS.filter(f => f.tags.includes('dinner') && f.servings[0].calories < remaining).slice(0, 3)
      quickReplies = ['What should I eat now?', 'Dinner suggestions', 'Snack options']
      break

    case 'tips':
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
      const tip = DAILY_TIPS[dayOfYear % DAILY_TIPS.length]
      const nextTip = DAILY_TIPS[(dayOfYear + 1) % DAILY_TIPS.length]
      response = `💡 **Daily Nutrition Tip**\n\n${tip.emoji} ${tip.tip}\n\n🔜 **Tomorrow's tip preview:**\n${nextTip.emoji} ${nextTip.tip}`
      suggestedFoods = []
      quickReplies = ['Show all tips', 'Weight loss tips', 'Gym tips']
      break

    default:
      // Smart fallback — search the DB for anything matching the query
      const searchResults = searchFoods(message, 5)
      if (searchResults.length > 0) {
        response = `🔍 **Found in our Pakistani Food Database:**\n\nHere's what I found matching your query:`
        suggestedFoods = searchResults
        quickReplies = ['Compare two foods', 'Meal plan for today', 'High protein options']
      } else {
        response = `🤔 I'm your **PulseFit AI Nutrition Coach**, focused on Pakistani food and nutrition.\n\nTry asking me:\n• "What should I eat after gym?"\n• "Low calorie lunch options"\n• "I had biryani — what for dinner?"\n• "High protein nashta batao"\n• "Aaj kitni calories baqi hain?"`
        suggestedFoods = []
        quickReplies = ['Meal plan for today', 'High protein foods', 'Weight loss tips', 'Today\'s status']
      }
  }

  return res.json({
    success: true,
    data: {
      response,
      intent,
      suggestedFoods: suggestedFoods.slice(0, 5),
      quickReplies,
      context: {
        todayCalories,
        calorieGoal,
        remaining,
        pct,
        goal,
        lifestyle,
      },
    },
  })
}

// ─────────────────────────────────────────────────────────────
//  TDEE CALCULATOR
//  GET /api/ai-coach/tdee?age=22&weight=70&height=175&gender=male&activity=moderate
// ─────────────────────────────────────────────────────────────
export const calculateTDEE = (req, res) => {
  const { age, weight, height, gender = 'male', activity = 'moderate' } = req.query

  if (!age || !weight || !height) {
    return res.status(400).json({ success: false, message: 'Provide age, weight (kg), height (cm)' })
  }

  const a = parseFloat(age)
  const w = parseFloat(weight)
  const h = parseFloat(height)

  // Mifflin-St Jeor BMR
  const bmr = gender === 'female'
    ? (10 * w) + (6.25 * h) - (5 * a) - 161
    : (10 * w) + (6.25 * h) - (5 * a) + 5

  const activityMultipliers = {
    sedentary:  1.2,
    light:      1.375,
    moderate:   1.55,
    active:     1.725,
    very_active: 1.9,
  }

  const multiplier = activityMultipliers[activity] || 1.55
  const tdee       = Math.round(bmr * multiplier)

  const goals = {
    lose:     Math.round(tdee - 500),
    maintain: tdee,
    gain:     Math.round(tdee + 400),
  }

  const bmi = (w / Math.pow(h / 100, 2)).toFixed(1)
  const bmiCat =
    bmi < 18.5 ? { label: 'Underweight', advice: 'Focus on gaining lean muscle mass' } :
    bmi < 25   ? { label: 'Normal',       advice: 'Maintain your current habits' } :
    bmi < 30   ? { label: 'Overweight',   advice: 'A 300-500 kcal daily deficit is sustainable' } :
                 { label: 'Obese',         advice: 'Consult a doctor before starting a diet' }

  // Protein target: 1.6g per kg bodyweight for active, 1.2g for sedentary
  const proteinTarget = Math.round(w * (activity === 'active' || activity === 'very_active' ? 1.8 : 1.4))

  return res.json({
    success: true,
    data: {
      bmr:           Math.round(bmr),
      tdee,
      bmi:           parseFloat(bmi),
      bmiCategory:   bmiCat,
      goals,
      proteinTarget,
      activityLabel: activity,
      advice: `Your TDEE is ${tdee} kcal/day. ${bmiCat.advice}. Aim for ${proteinTarget}g protein daily.`,
    },
  })
}

// ─────────────────────────────────────────────────────────────
//  FOOD ENCYCLOPEDIA
//  GET /api/ai-coach/encyclopedia?category=BBQ&gymOnly=true&limit=20
// ─────────────────────────────────────────────────────────────
export const getFoodEncyclopedia = (req, res) => {
  const { category = '', gymOnly = false, dietOnly = false, limit = 20, sort = 'name' } = req.query

  let foods = [...PAKISTANI_FOODS]

  if (category) {
    foods = foods.filter(f => f.category.toLowerCase() === category.toLowerCase())
  }
  if (gymOnly === 'true') {
    foods = foods.filter(f => f.gymFriendly)
  }
  if (dietOnly === 'true') {
    foods = foods.filter(f => f.tags.includes('diet') || f.category === 'Diet Meals')
  }

  if (sort === 'calories') foods.sort((a, b) => a.servings[0].calories - b.servings[0].calories)
  else if (sort === 'protein') foods.sort((a, b) => b.servings[0].protein - a.servings[0].protein)
  else foods.sort((a, b) => a.name.localeCompare(b.name))

  return res.json({
    success: true,
    data: foods.slice(0, parseInt(limit)),
    total: foods.length,
    categories: FOOD_CATEGORIES,
  })
}