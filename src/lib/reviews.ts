export type Review = {
  name: string; // real customer name (with their permission)
  city: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  photo?: string; // optional: path under /public, e.g. "/reviews/ayesha.jpg"
};

/**
 * Add REAL reviews here, only from customers who actually used PawCare
 * and agreed to be quoted. The "What early users say" section on the
 * landing page appears automatically, with the average star rating.
 *
 * Example shape:
 * { name: "…", city: "Lahore", rating: 5, text: "…", photo: "/reviews/name.jpg" },
 */
export const REVIEWS: Review[] = [];

export function averageRating(reviews: Review[]) {
  if (reviews.length === 0) return 0;
  return reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
}
