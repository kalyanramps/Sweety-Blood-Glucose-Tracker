const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  listReadings,
  createReading,
  updateReading,
  deleteReading,
} = require('../controllers/readingsController');

const router = express.Router();

// Every readings route requires a valid logged-in user
router.use(requireAuth);

router.get('/', listReadings);
router.post('/', createReading);
router.put('/:id', updateReading);
router.delete('/:id', deleteReading);

module.exports = router;
