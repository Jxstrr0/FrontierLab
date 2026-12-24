// The end of a career (race update R5, SCREENS §28c): the front page of The
// Weekly Inference for the ending reached, the career on one screen, a picture
// to share, and Keep playing for every ending but a sale.
import { useEffect, useState } from 'preact/hooks';
import * as cmd from '../../sim/commands';
import { careerSummary, endingOf } from '../../sim/endings';
import { keepEnding } from '../../sim/save/endingsStore';
import { keepPassportStamp } from '../../sim/save/passport';
import { LabMedallion, Modal, Row } from '../components';
import { count, gameDate, money } from '../format/format';
import { act, modal, screen, setGame, toast, useGame } from '../store';
import { Masthead } from '../weekly/LedgerCard';
import '../weekly/weekly.css';
import { NEWS } from '../../data/newsreader';
import { reading, readNews, stopNews } from '../sound/newsreader';
import { EndingArt } from './EndingArt';
import { endingText } from './endingText';
import './endings.css';

export function EndingModal() {
  const s = useGame();
  const id = endingOf(s);
  const [isNew, setNew] = useState(false);
  const [busy, setBusy] = useState(false);
  // The words stay once a reading has begun, so the page doesn't jump when it ends.
  const [heard, setHeard] = useState(false);
  const isReading = reading.value !== null;
  useEffect(() => {
    if (isReading) setHeard(true);
  }, [isReading]);
  useEffect(() => {
    if (!id) {
      modal.value = null;
      return;
    }
    act(cmd.noteEnding);
    setNew(keepEnding(id));
    keepPassportStamp(s);
    // Read out once it has opened, with Sound on; closing the page stops it.
    void readNews(id, 0.6);
    return stopNews;
  }, [id]);
  if (!id) return null;

  const text = endingText(s, id);
  const sum = careerSummary(s);
  const sym = s.settings.currency;
  const week = s.race.over?.week ?? s.clock.week;
  const first = gameDate(s.meta.startDate, 0).slice(-4);
  const last = gameDate(s.meta.startDate, week * 7).slice(-4);
  const facts = [
    { label: 'Best model', value: sum.quality.toFixed(1) },
    { label: 'Models trained', value: count(sum.models) },
    { label: 'ARR', value: money(sum.arr, sym) },
    { label: 'Customers', value: money(sum.customers, '') },
  ];

  const share = async () => {
    setBusy(true);
    try {
      const { drawEnding, shareEnding } = await import('./sharePicture');
      const canvas = await drawEnding(id, text, {
        lab: s.meta.bankName,
        years: `${first} to ${last}`,
        facts,
      });
      if ((await shareEnding(canvas, id)) === 'saved') toast('Picture saved.', 'good');
    } catch (err) {
      // Closing the share sheet is not a failure.
      if ((err as Error)?.name !== 'AbortError') toast('The picture couldn’t be made.', 'bad');
    } finally {
      setBusy(false);
    }
  };
  const leave = () => {
    setGame(null);
    modal.value = null;
    screen.value = 'title';
  };
  const sold = id === 'absorbed';

  return (
    <Modal
      title={text.name}
      class="weekly-modal ending-modal"
      icon={<LabMedallion meta={s.meta} size={30} />}
      onClose={sold ? undefined : () => (modal.value = null)}
      footer={
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" disabled={busy} onClick={share}>
            Share
          </button>
          {sold ? (
            <button type="button" class="btn btn-primary" onClick={leave}>
              Exit to title
            </button>
          ) : (
            <button type="button" class="btn btn-primary" onClick={() => (modal.value = null)}>
              Keep playing
            </button>
          )}
        </div>
      }
    >
      <section class={`ledger ledger-press${s.settings.reducedMotion ? ' is-reduced' : ''}`}>
        <Masthead date={gameDate(s.meta.startDate, week * 7)} edition="Special edition" />
        <EndingArt id={id} />
        <h4 class="frontpage-headline">{text.headline}</h4>
        <p class="frontpage-standfirst">{text.standfirst}</p>
        <button
          type="button"
          class="btn btn-small btn-secondary ending-read"
          onClick={() => (isReading ? stopNews() : void readNews(id, 0, true))}
        >
          {isReading ? 'Stop reading' : 'Hear it read'}
        </button>
        {heard && <p class="ending-words">{NEWS[id].text}</p>}
        <div class="frontpage-story">
          {text.story.map((t) => (
            <p>{t}</p>
          ))}
        </div>
      </section>
      <section class="ending-sum" aria-label="Your career">
        {isNew && <p class="ending-new">New ending found: {text.name}</p>}
        <Row label="Years" value={`${first} to ${last}`} strong />
        <Row label="Model at the end" value={sum.quality.toFixed(1)} />
        <Row label="Models trained" value={count(sum.models)} />
        <Row label="Annual recurring revenue" value={money(sum.arr, sym)} />
        <Row label="Worth" value={money(sum.value, sym)} />
        <Row label="Customers" value={count(sum.customers)} />
        <Row label="Sales offices" value={count(sum.offices)} />
        <Row label="World risk" value={`${Math.round(sum.world * 100)} of 100`} />
      </section>
    </Modal>
  );
}
