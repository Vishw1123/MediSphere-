const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, roleGuard } = require('../middleware/authMiddleware');

router.get('/doctors/unapproved', authMiddleware, roleGuard('admin'), adminController.getUnapprovedDoctors);
router.put('/doctors/approve/:doctorId', authMiddleware, roleGuard('admin'), adminController.approveDoctor);
router.delete('/doctors/reject/:doctorId', authMiddleware, roleGuard('admin'), adminController.rejectDoctor);
router.get('/users', authMiddleware, roleGuard('admin'), adminController.getAllUsers);
router.get('/doctors', authMiddleware, roleGuard('admin'), adminController.getAllDoctors);
router.delete('/users/:userId', authMiddleware, roleGuard('admin'), adminController.deleteUserOrDoctor);
router.get('/appointments', authMiddleware, roleGuard('admin'), adminController.getAllAppointments);
router.put('/appointments/cancel/:appointmentId', authMiddleware, roleGuard('admin'), adminController.cancelAppointment);
router.get('/reviews', authMiddleware, roleGuard('admin'), adminController.getAllReviews);
router.delete('/reviews/:reviewId', authMiddleware, roleGuard('admin'), adminController.deleteReview);


module.exports = router;
