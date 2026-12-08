import { useFonts } from 'expo-font';
import { FONT_ASSETS } from './fontRegistry';

export default function usePoplineFonts() {
  return useFonts(FONT_ASSETS);
}
