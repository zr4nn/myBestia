import express from 'express';
import {
  getAllAnimals,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  createQuickLog,
  seedSampleAnimals,
} from '../controllers/animalController.js';

const router = express.Router();

router.get('/', getAllAnimals);
router.post('/', createAnimal);
router.post('/seed', seedSampleAnimals);
router.put('/:id', updateAnimal);
router.delete('/:id', deleteAnimal);
router.post('/:id/quick-log', createQuickLog);

export default router;