const express = require('express');
const router  = express.Router();
const { submitRSVP, getInvitationRSVPs } = require('../controllers/rsvpController');
const { protect } = require('../middleware/auth');

router.post('/:shareableId', submitRSVP);              // Public
router.get('/:id',  protect, getInvitationRSVPs);     // Owner only

module.exports = router;
