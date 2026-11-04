// #genai: How much room the navigation bar takes at the bottom of the screen right now. `AppScreen`
// reads it so the last row of a screen is never hidden behind the bar; it is 0 where there is no bar.
import { createContext, useContext } from 'react';

export const NavReserveContext = createContext(0);

export function useNavReserve() {
  return useContext(NavReserveContext);
}
