// Settings › Help and about › Play counts: the On/Off switch for anonymous play
// counts (src/app/analytics.ts). On by default; Off is remembered on this
// device (frontierlab.analytics) and drops any notes still waiting. Hidden on
// itch.io, where nothing is ever sent.
import { useState } from 'preact/hooks';
import { playCountsOn, setPlayCounts, showPlayCountsSwitch } from '../analytics';
import { SectionTitle, Toggle } from '../components';

export function PlayCountsSetting() {
  const [on, setOn] = useState(playCountsOn);
  if (!showPlayCountsSwitch()) return null;
  return (
    <>
      <SectionTitle>Play counts</SectionTitle>
      <Toggle
        label="Play counts"
        hint="Anonymous, no cookies."
        checked={on}
        onChange={(v) => {
          setPlayCounts(v);
          setOn(v);
        }}
      />
      <p class="muted small settings-note">
        Counts which parts of the game get played, so the next update fixes the right thing. No
        cookies, nothing that says who you are, and never your save, your codes or anything you
        type.{' '}
        <a href="https://longlight.games/privacy.html" target="_blank" rel="noopener">
          Privacy
        </a>
      </p>
    </>
  );
}
