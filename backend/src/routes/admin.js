const express   = require('express');
const router    = express.Router();
const adminCtrl = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/stats',             adminCtrl.getStats);
router.get('/users',             adminCtrl.getAllUsers);
router.patch('/users/:id/role',  adminCtrl.updateUserRole);
router.get('/templates',         adminCtrl.getAllTemplates);
router.post('/templates',        adminCtrl.createTemplate);
router.put('/templates/:id',     adminCtrl.updateTemplate);
router.delete('/templates/:id',  adminCtrl.deleteTemplate);

module.exports = router;
