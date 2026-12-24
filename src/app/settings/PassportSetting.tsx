// Settings › Help and about › Longlight Passport, a studio piece: the "Add to
// Longlight Passport" button. A tap builds this game's stamp (headline numbers
// only, src/sim/save/passport.ts), keeps it on this device first, then opens
// the Passport in a new tab with the same stamp in the link, straight from the
// tap so the browser allows the tab. From the title, with no game loaded, it
// sends the stamp the last save kept. Hidden in browsers too old to make links.
import { useState } from 'preact/hooks';
import type { GameState } from '../../sim/state';
import { SectionTitle } from '../components';
import {
  keepPassportStamp,
  openPassport,
  passportSupported,
  storedPassportStamp,
} from '../../sim/save/passport';

export function PassportSetting(p: { game: GameState | null }) {
  const [note, setNote] = useState('');
  if (!passportSupported()) return null;
  const add = () => {
    // Keep the stamp first, so the game's own copy and the link's are the same stamp.
    const stamp = p.game ? keepPassportStamp(p.game) : storedPassportStamp();
    if (!stamp) {
      setNote('Start or continue a game first, then tap again.');
      return;
    }
    setNote('');
    openPassport(stamp).catch(() =>
      setNote("The Passport didn't open. Allow new tabs for this site, then try again."),
    );
  };
  return (
    <>
      <SectionTitle>Longlight Passport</SectionTitle>
      <button type="button" class="btn btn-block llp-passport-btn" onClick={add}>
        Add to Longlight Passport
      </button>
      <p class="muted small settings-note">
        Stamps your lab's headline numbers (company value, revenue, customers, offices, models,
        milestones) in the Longlight Passport, which collects one from every Longlight Interactive
        game. Never your save, your lab's name or anything you type.
      </p>
      {note && (
        <p class="small settings-note" role="status">
          {note}
        </p>
      )}
    </>
  );
}
