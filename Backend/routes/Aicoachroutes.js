import express from 'express'
import {
  getDailyTip,
  getAllTips,
  compareFoods,
  getGoalSuggestions,
  analyzeMeal,
  chatWithCoach,
  calculateTDEE,
  getFoodEncyclopedia,
} from '../controllers/aiCoachController.js'
import protect from '../middleware/authMiddleware.js'

const router = express.Router()
router.use(protect)

// Tips
router.get('/tip',          getDailyTip)          // today's rotating tip
router.get('/tips',         getAllTips)            // all tips

// Chat
router.post('/chat',        chatWithCoach)         // main chat endpoint

// Food tools
router.get('/compare',      compareFoods)          // ?a=chicken_tikka&b=biryani
router.get('/suggestions',  getGoalSuggestions)    // ?goal=lose&meal=lunch
router.post('/analyze',     analyzeMeal)           // analyze a meal or query
router.get('/encyclopedia', getFoodEncyclopedia)   // browse food DB

// Calculators
router.get('/tdee',         calculateTDEE)         // ?age=22&weight=70&height=175

export default router