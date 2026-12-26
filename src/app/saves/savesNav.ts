// Where the Saves screen opens and where its Close goes back to. Settings'
// Saves card (the layout every Longlight game shares) opens the screen at one
// of its three parts; from the title, closing it then returns to Settings.
import { signal } from '@preact/signals';
import { openPanel, screen } from '../store';

export type SavesPart = 'phone' | 'code' | 'cloud';

/** The part to scroll to when the Saves screen next opens, then cleared. */
export const savesPart = signal<SavesPart | null>(null);
/** From the title: the screen the Saves screen's Close returns to. */
export const savesBack = signal<'title' | 'settings'>('title');

/** Goes to the Saves screen's Cloud backup part, from a game or from the title's screens. */
export function showCloud(): void {
  const here = document.getElementById('saves-cloud');
  if (here) return here.scrollIntoView({ block: 'start' });
  savesPart.value = 'cloud';
  if (screen.value === 'game') openPanel({ type: 'saves' });
  else screen.value = 'saves';
}
