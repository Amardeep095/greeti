const express = require('express');
const router  = express.Router();
const {
  getMyInvitations, getInvitation, getPublicInvitation,
  createInvitation, updateInvitation, deleteInvitation, updateStatus,
} = require('../controllers/invitationController');
const { protect } = require('../middleware/auth');

// PUBLIC — must be before /:id to avoid "public" being caught as an ObjectId
router.get('/public/:shareableId', getPublicInvitation);

// PRIVATE
router.get('/',          protect, getMyInvitations);
router.post('/',         protect, createInvitation);
router.get('/:id',       protect, getInvitation);
router.put('/:id',       protect, updateInvitation);
router.patch('/:id/status', protect, updateStatus);
router.delete('/:id',    protect, deleteInvitation);

module.exports = router;
