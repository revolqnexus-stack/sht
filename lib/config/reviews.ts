/**
 * Google reviews shown on the site (A8: none are invented).
 *
 * TODO_CONTENT: copy real reviews from the shop's Google Business Profile.
 * Use the reviewer's name as Google shows it, the star rating, the relative
 * date ("3 weeks ago") and the text, unedited. While this list is empty the
 * reviews section shows only the 4.4 rating and a link to Google.
 */
export type Review = {
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;
  text: string;
};

export const reviews: Review[] = [];
