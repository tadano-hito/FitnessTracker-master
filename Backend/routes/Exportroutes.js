import express from 'express'
import { getExportData } from '../controllers/exportController.js'
import protect from '../middleware/authMiddleware.js'
//                              ↑ check your middleware folder filename

const router = express.Router()

// GET /api/export/report
router.get('/report', protect, getExportData)

export default router