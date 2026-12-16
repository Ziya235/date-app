import { useCallback, useEffect, useRef, useState } from 'react';
import { HeartBurst, Sparkles } from './components/Effects.jsx';
import Envelope from './screens/Envelope.jsx';
import Ask from './screens/Ask.jsx';
import { SaidYes, What, When } from './screens/Steps.jsx';
import Ticket from './screens/Ticket.jsx';
import { FROM, TO, pad, toISODate } from './config.js';
import { sendAnswer } from './api.js';

export default function App() {
  const [step, setStep] = useState('envelope');
  const [leaving, setLeaving] = useState(false);
  const [answer, setAnswer] = useState({ noCount: 0, date: null, time: null, activities: [], ticketNo: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const screenRef = useRef(null);
  const hearts = useRef(null);

  useEffect(() => { document.title = `A letter for ${TO} 💌`; }, []);

  const go = next => {
    setLeaving(true);
    setTimeout(() => { setLeaving(false); setStep(next); }, 420);
  };
  const burst = n => hearts.current?.burst(n);

  const submit = useCallback(async a => {
    setStatus('sending');
    try {
      await sendAnswer({
        to: TO,
        from: FROM,
        date: toISODate(a.date),
        time: `${pad(a.time.h)}:${pad(a.time.m)}`,
        activities: a.activities,
        noCount: a.noCount,
        ticketNo: a.ticketNo,
      });
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }, []);

  const screens = {
    envelope: <Envelope onOpen={() => go('ask')} />,
    ask: (
      <Ask screenRef={screenRef} onYes={noCount => {
        setAnswer(a => ({ ...a, noCount }));
        burst(30); go('yes');
      }} />
    ),
    yes: <SaidYes onNext={() => { burst(20); go('when'); }} />,
    when: <When onNext={(date, time) => { setAnswer(a => ({ ...a, date, time })); go('what'); }} />,
    what: (
      <What onNext={activities => {
        const full = { ...answer, activities, ticketNo: String(Math.floor(100000 + Math.random() * 900000)) };
        setAnswer(full);
        submit(full);
        go('ticket');
        setTimeout(() => burst(36), 2700);
      }} />
    ),
    ticket: <Ticket answer={answer} status={status} onRetry={() => submit(answer)} />,
  };

  return (
    <main className="card">
      <Sparkles />
      <section
        key={step}
        ref={screenRef}
        className={`screen s-${step} ${leaving ? 'leaving' : 'active'}`}
      >
        {screens[step]}
      </section>
      <HeartBurst ref={hearts} />
    </main>
  );
}
