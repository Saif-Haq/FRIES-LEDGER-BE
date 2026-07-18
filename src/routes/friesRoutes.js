const express = require('express');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createFriesLog,
  getMyFriesLogs,
  getFriesLogById,
  updateFriesLog,
  deleteFriesLog,
} = require('../controllers/friesController');

const router = express.Router();

router.get('/mine', protect, getMyFriesLogs);
router.post('/', protect, upload.single('image'), createFriesLog);
router.get('/:id', getFriesLogById);
router.put('/:id', protect, upload.single('image'), updateFriesLog);
router.delete('/:id', protect, deleteFriesLog);

module.exports = router;
