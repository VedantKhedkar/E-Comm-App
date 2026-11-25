import { Router } from 'express';
import * as addressController from './address.controller.js';
import { authenticate, requireRole } from '../auth/auth.middleware.js';

export const addressRouter = Router();

addressRouter.use(authenticate, requireRole('CUSTOMER'));

addressRouter.get('/', addressController.listAddresses);
addressRouter.post('/', addressController.createAddress);
addressRouter.put('/:id', addressController.updateAddress);
addressRouter.delete('/:id', addressController.deleteAddress);
addressRouter.patch('/:id/default', addressController.setDefaultAddress);
