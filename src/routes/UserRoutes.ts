import { Router } from 'express';
import { UserController } from '../controllers/UserController';

const router = Router();
const userController = new UserController();

router.post('/user', (req, res) => userController.createUser(req, res));
router.put('/user/:id', (req, res) => userController.updateUser(req, res));
router.delete('/user/:id', (req, res) => userController.deleteUser(req, res));

export default router;
