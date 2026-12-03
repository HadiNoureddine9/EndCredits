/** The three families from DESIGN.md "Type", as expo-font family definitions. Loaded once in the root layout. */
import { Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold } from '@expo-google-fonts/barlow';
import { BarlowCondensed_500Medium, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { BodoniModa_400Regular_Italic } from '@expo-google-fonts/bodoni-moda';
import type { FontFamilyDefinition } from 'expo-font';

export const FONT_FAMILIES: FontFamilyDefinition[] = [
  { fontFamily: 'BodoniModa', fontDefinitions: [{ path: BodoniModa_400Regular_Italic, weight: 400, style: 'italic' }] },
  {
    fontFamily: 'BarlowCondensed',
    fontDefinitions: [
      { path: BarlowCondensed_500Medium, weight: 500 },
      { path: BarlowCondensed_600SemiBold, weight: 600 },
      { path: BarlowCondensed_700Bold, weight: 700 },
    ],
  },
  {
    fontFamily: 'Barlow',
    fontDefinitions: [
      { path: Barlow_400Regular, weight: 400 },
      { path: Barlow_500Medium, weight: 500 },
      { path: Barlow_600SemiBold, weight: 600 },
    ],
  },
];
