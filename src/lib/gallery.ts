export type GalleryItem = {
  before: string; // path under /public, e.g. "/gallery/bruno-before.jpg"
  after: string; // e.g. "/gallery/bruno-after.jpg"
  caption: string; // e.g. "Bruno, Golden Retriever — full groom, DHA Lahore"
};

/**
 * Add REAL before/after photos of your own grooming work here (with the pet
 * owner's permission). Put the image files in /public/gallery/.
 * The "Before & after" section appears on the landing page automatically
 * once there is at least one item.
 */
export const GALLERY: GalleryItem[] = [];
