const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
} = require('../controllers/reportsController');

const router = express.Router();

// Every report route requires a valid logged-in user
router.use(requireAuth);

router.get('/daily', getDailyReport);
router.get('/month-to-date', getMonthToDateReport);
router.get('/previous-month', getPreviousMonthReport);

module.exports = router;
