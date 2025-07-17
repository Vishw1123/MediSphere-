const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { authMiddleware, doctorOnly } = require('../middleware/authMiddleware');

router.post('/profile', authMiddleware, doctorOnly, doctorController.createOrUpdateProfile);
router.post('/availability', authMiddleware, doctorOnly, doctorController.setAvailability);
router.get('/appointments', authMiddleware, doctorOnly, doctorController.getAppointments);
router.get('/profile', authMiddleware, doctorOnly, doctorController.getProfile);


module.exports = router;
