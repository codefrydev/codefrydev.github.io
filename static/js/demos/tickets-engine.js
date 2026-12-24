/**
 * Tickets from takings. Nobody publishes ticket counts for one film, so all of these are estimates.
 * The films and prices are in data/box_office.json.
 */

/**
 * Opening weekends sell more evening, 3D and big-screen tickets than an ordinary week. In the three we can
 * check, people paid 25%, 28% and 36% more than the year's average. For the rest, add the middle: 30%.
 */
export const OPENING = 1.3;

/** The average ticket for a year, or for the latest year before it that has one. */
export function averageIn(prices, year) {
  const from = Math.max(...Object.keys(prices).map(Number).filter((y) => y <= year));
  return { price: prices[from], from };
}

export const sold = (took, price) => took / price;

/** What an opening-weekend ticket cost: worked out from the count if there is one, else the average plus 30%. */
export const openingPrice = (film, prices) => (film.counted ? film.took / (film.counted * 1e6) : averageIn(prices, film.year).price * OPENING);

/** The average ticket at which one film would have sold exactly as many as another. */
export const levelPrice = (took, other, otherPrice) => (took * otherPrice) / other;
