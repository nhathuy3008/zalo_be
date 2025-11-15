const express = require('express');
const router = express.Router();

const accountController = require('../controllers/accountController');
const { verifyAuth, verifyRole } = require('../middleware/authMiddleware');
router.post('/login', accountController.login);
router.post('/register', verifyAuth, verifyRole('admin'), accountController.register);
router.get('/', verifyAuth, accountController.getAllAccounts);
router.get('/except-me', verifyAuth, accountController.getAllExceptCurrent);
router.get('/search', verifyAuth, accountController.searchUsers);
router.get('/:id', verifyAuth, accountController.getAccountById);
router.put('/:id', verifyAuth, accountController.updateAccount);
router.put('/:id/role', verifyAuth, verifyRole('admin'), accountController.updateRole);
router.delete('/:id', verifyAuth, verifyRole('admin'), accountController.deleteAccount);

module.exports = router;
