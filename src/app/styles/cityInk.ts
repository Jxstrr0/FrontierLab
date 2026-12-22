// Prints the menus in a city's ink ("City ink" look, ART_DIRECTION §1.1): sets
// --city-ink on the page, and tokens.css derives every accent from it. The title
// screen, the New Game wizard and the running game each say which city.
import { CITIES } from '../../data/cities';

export function setCityInk(cityId: string): void {
  const ink = CITIES[cityId]?.ink;
  if (ink) document.documentElement.style.setProperty('--city-ink', ink);
}
