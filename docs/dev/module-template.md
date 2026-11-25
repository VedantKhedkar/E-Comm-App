# Standard Module Pattern

Every new backend feature follows this layout under `apps/api/src/modules/<name>/`:

```
<name>/
  <name>.routes.js       # Express router – mount it in app.js
  <name>.service.js      # Business logic – pure functions, no req/res
  <name>.validation.js   # Zod schemas exported by name
```

## Route file template

```js
// apps/api/src/modules/example/example.routes.js
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { CreateExampleSchema } from './example.validation.js';
import * as ExampleService from './example.service.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const result = await ExampleService.list(req.user.id);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.post('/', requireAuth, validate(CreateExampleSchema), async (req, res, next) => {
  try {
    const result = await ExampleService.create(req.user.id, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

export default router;
```

## Service file template

```js
// apps/api/src/modules/example/example.service.js
import { prisma } from '../../db/prisma.js';

export async function list(userId) {
  return prisma.example.findMany({ where: { userId } });
}

export async function create(userId, data) {
  return prisma.example.create({ data: { ...data, userId } });
}
```

## Validation file template

```js
// apps/api/src/modules/example/example.validation.js
import { z } from 'zod';

export const CreateExampleSchema = z.object({
  name: z.string().min(1).max(100),
  value: z.number().int().positive(),
});
```

## Rules

- Services receive **plain data** (no req, no res).
- Routes must `try/catch` and call `next(err)`.
- Throw `{ status, message }` from services; the global error handler formats them.
- All money values in integer paise; Zod schema validates `.int()`.
- Admin routes require `requireRole(['ADMIN', 'STORE_OWNER', 'STORE_MANAGER'])`.
