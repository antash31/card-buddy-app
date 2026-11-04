// #genai: The fluid gradients a person can dress their account card in. Each is a base colour and three
// others that bloom out of it (see `FluidGradient`). `ink` is the text colour that reads on it.
export const GRADIENTS = [
  { id: 'meadow', label: 'Meadow', colors: ['#1E7A44', '#6FC27B', '#EAE3A8', '#2D6E55'], ink: 'light' },
  { id: 'dusk', label: 'Dusk', colors: ['#2A1A6B', '#7C5CFA', '#FF8FB1', '#3A2A9A'], ink: 'light' },
  { id: 'ocean', label: 'Ocean', colors: ['#0A3A78', '#2DA6E0', '#9BE6F4', '#1B5DB5'], ink: 'light' },
  { id: 'ember', label: 'Ember', colors: ['#8A1E22', '#F2693A', '#FFC770', '#C23A44'], ink: 'light' },
  { id: 'aurora', label: 'Aurora', colors: ['#0E5654', '#2ED3A2', '#B86CF0', '#1C3A8E'], ink: 'light' },
  { id: 'mist', label: 'Mist', colors: ['#A9C0EC', '#DCCBF4', '#F7D6D1', '#BDE3D8'], ink: 'dark' },
];

export const LOOKS = [
  { id: 'banner', label: 'Banner' },
  { id: 'full', label: 'Full' },
];

export const DEFAULT_GRADIENT = 'meadow';
export const DEFAULT_LOOK = 'banner';

export function gradientById(id) {
  return GRADIENTS.find((gradient) => gradient.id === id) ?? null;
}

export function isLook(id) {
  return LOOKS.some((look) => look.id === id);
}
