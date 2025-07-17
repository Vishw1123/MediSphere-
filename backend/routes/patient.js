const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { authMiddleware, roleGuard } = require('../middleware/authMiddleware');

router.get('/doctors', authMiddleware, roleGuard('patient'), patientController.getDoctors);
router.post('/appointments', authMiddleware, roleGuard('patient'), patientController.bookAppointment);
router.get('/appointments', authMiddleware, roleGuard('patient'), patientController.getMyAppointments);
router.delete('/appointments/:id', authMiddleware, roleGuard('patient'), patientController.cancelAppointment);
router.post('/reviews', authMiddleware, roleGuard('patient'), patientController.submitReview);

module.exports = router;
