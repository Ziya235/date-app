import { useMemo } from 'react';
import { Heart } from '../components/Cat.jsx';
import { ACTIVITIES, FROM, TO, fmtTime } from '../config.js';
import { googleCalendarUrl, icsDataUrl } from '../calendar.js';

// A teasing line based on how many times she went for the "No" button
function noReaction(n) {
  if (n === 0) return { stamp: 'STRAIGHT TO YES', line: `Not a single "No". I knew it 😌` };
  if (n <= 2) return { stamp: `${n}× ALMOST NO`, line: `You almost said "No"… almost 😏` };
  if (n <= 6) return { stamp: `${n}× TRIED "NO"`, line: `${n} tries at "No", and the ticket is still yours 😏` };
  return { stamp: `${n}× TRIED "NO"`, line: `${n} attempts at "No"?! Stubborn. Still a date though 😼` };
}

export default function Ticket({ answer, status, onRetry }) {
  const { date, time, activities, ticketNo, noCount } = answer;
  const reaction = noReaction(noCount);

  const bars = useMemo(() => {
    let seed = Number(ticketNo);
    return Array.from({ length: 34 }, () => {
      seed = (seed * 9301 + 49297) % 233280;
      return { w: 1 + Math.floor((seed / 233280) * 4), gap: seed % 5 === 0 };
    });
  }, [ticketNo]);

  const plan = ACTIVITIES.filter(a => activities.includes(a.id));

  const event = {
    title: `Date with ${FROM} 💕`,
    details: `Plan: ${plan.map(a => `${a.ico} ${a.label}`).join(', ')}\nTicket No. ${ticketNo}`,
    date, time, uid: ticketNo,
  };

  return (
    <>
      <div className="slot-wrap">
        <div className="slot" />
        <div className="ticket-clip">
          <div className="ticket out">
            <div className="t-top">
              <span><b>●</b> {FROM.toUpperCase()} INVITES YOU</span>
              <span>NO. {ticketNo}</span>
            </div>
            <div className="t-title">
              <small>INVITATION · ONE EVENING</small>
              <h2>Date <em>ticket</em></h2>
              <small>ADMIT TWO</small>
            </div>
            <div className="t-row">
              <div><small>DATE</small><b>{date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}</b></div>
              <div><small>TIME</small><b>{fmtTime(time.h, time.m)}</b></div>
            </div>
            <div className="t-plan">
              <small>TONIGHT'S PLAN</small>
              <div className="chips">{plan.map(a => <span key={a.id}>{a.ico} {a.label}</span>)}</div>
            </div>
            <div className="fine">VALID FOR ONE EVENING · NON-REFUNDABLE · LATENESS FORGIVEN</div>
            <div className="t-stamp">{reaction.stamp}</div>
            <div className="perf" />
            <div className="t-bottom">
              <div style={{ flex: 1 }}>
                <div className="barcode">
                  {bars.map((b, i) => <i key={i} style={{ width: b.w, marginRight: b.gap ? 3 : 0 }} />)}
                </div>
                <div className="t-no">TICKET-{date.getFullYear()} · {ticketNo}</div>
              </div>
              <div className="t-heart"><Heart size={20} /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="final">
        <div className="big">{TO}, it's official, we have a date!</div>
        <div className="hand" style={{ marginTop: 6 }}>Your ticket's right here, I've got the rest</div>
        <div className="no-reaction">{reaction.line}</div>
        <div className="cal-links">
          <a className="btn-ghost" href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer">📅 Google Calendar</a>
          <a className="btn-ghost" href={icsDataUrl(event)} download={`date-${ticketNo}.ics`}>🍎 Apple / Outlook</a>
        </div>
        <div className={`send-status ${status}`}>
          {status === 'sending' && <>Sending your answer to {FROM}…</>}
          {status === 'sent' && <>💌 {FROM} got your answer!</>}
          {status === 'error' && (
            <>Couldn't send it 😿 <button className="btn-ghost retry" onClick={onRetry}>Try again</button></>
          )}
        </div>
      </div>
    </>
  );
}
