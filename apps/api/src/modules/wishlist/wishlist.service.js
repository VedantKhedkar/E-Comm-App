import { prisma } from '../../db/prisma.js';
import * as cartService from '../cart/cart.service.js';

export async function getWishlist(userId) {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    include: {
      product: {
        include: {
          images: { orderBy: { displayOrder: 'asc' } },
          category: true,
          variants: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const formatted = items
    .filter((it) => it.product && !it.product.deletedAt)
    .map((it) => {
      const { product } = it;
      const totalStock = product.variants.reduce((acc, v) => acc + (v.stock || 0), 0);
      const isAvailable = totalStock > 0 && product.isActive;

      return {
        id: it.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        categoryId: product.categoryId,
        categoryName: product.category?.name,
        mrpPaise: product.mrpPaise,
        pricePaise: product.pricePaise,
        stock: totalStock,
        isAvailable,
        thumbnailUrl: product.images?.[0]?.url || null,
        variants: product.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          name: v.name,
          pricePaise: v.pricePaise,
          mrpPaise: v.mrpPaise,
          stock: v.stock,
        })),
        createdAt: it.createdAt,
      };
    });

  return {
    items: formatted,
    totalCount: formatted.length,
  };
}

export async function addToWishlist(userId, productId) {
  if (!productId) {
    throw { status: 400, message: 'productId is required' };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product || product.deletedAt) {
    throw { status: 404, message: 'Product not found' };
  }

  await prisma.wishlistItem.upsert({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
    update: {},
    create: {
      userId,
      productId,
    },
  });

  return getWishlist(userId);
}

export async function removeFromWishlist(userId, productId) {
  await prisma.wishlistItem.deleteMany({
    where: { userId, productId },
  });

  return getWishlist(userId);
}

export async function moveWishlistToCart(userId, productId, { variantId } = {}) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true },
  });

  if (!product || product.deletedAt) {
    throw { status: 404, message: 'Product not found' };
  }

  let targetVariantId = variantId;
  if (!targetVariantId) {
    const inStock = product.variants.find((v) => v.stock > 0);
    targetVariantId = inStock?.id || product.variants[0]?.id;
  }

  if (!targetVariantId) {
    throw { status: 400, message: 'No valid variant available to add to cart' };
  }

  // Add to cart
  const updatedCart = await cartService.addItem(userId, {
    variantId: targetVariantId,
    quantity: 1,
  });

  // Remove from wishlist
  await prisma.wishlistItem.deleteMany({
    where: { userId, productId },
  });

  const updatedWishlist = await getWishlist(userId);

  return {
    message: 'Moved to cart',
    cart: updatedCart,
    wishlist: updatedWishlist,
  };
}

export async function mergeGuestWishlist(userId, productIds = []) {
  if (!Array.isArray(productIds) || productIds.length === 0) {
    return getWishlist(userId);
  }

  for (const pid of productIds) {
    if (!pid || typeof pid !== 'string') continue;

    const prod = await prisma.product.findUnique({
      where: { id: pid },
      select: { id: true, deletedAt: true },
    });

    if (prod && !prod.deletedAt) {
      await prisma.wishlistItem.upsert({
        where: {
          userId_productId: {
            userId,
            productId: pid,
          },
        },
        update: {},
        create: {
          userId,
          productId: pid,
        },
      });
    }
  }

  return getWishlist(userId);
}
