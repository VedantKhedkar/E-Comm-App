import { create } from 'zustand';
import { MOCK_REVIEWS } from '../data/reviews';

export const useReviewStore = create((set, get) => ({
  reviews: MOCK_REVIEWS,

  getReviewsByProduct: (productId) => {
    return get().reviews.filter((r) => !productId || r.productId === productId);
  },

  addReview: ({ productId, rating, title, comment, author, avatar, images, attributes }) => {
    const newReview = {
      id: `rev_${Date.now()}`,
      productId,
      author: author || 'Rahul Sharma',
      authorCity: 'Mumbai',
      avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      rating,
      title,
      comment,
      date: 'Just now',
      isVerifiedBuyer: true,
      helpfulCount: 0,
      images: images || [],
      attributes: attributes || {
        fabricQuality: 'Exceptional',
        colorAccuracy: 'As Shown in Photos',
        fitDrape: 'True to Specification',
      },
    };

    set({ reviews: [newReview, ...get().reviews] });
    return newReview;
  },

  markHelpful: (reviewId) => {
    set({
      reviews: get().reviews.map((r) => {
        if (r.id === reviewId) {
          return { ...r, helpfulCount: r.helpfulCount + 1 };
        }
        return r;
      }),
    });
  },
}));
