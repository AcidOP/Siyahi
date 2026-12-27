import { useStore } from '@nanostores/react';
import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { $artist, $estimate, $topic, fromServer } from '@/lib/store';
import Arrow from './Arrow';

interface Props { studio: string; whatsapp: string; demo: boolean }
const input = 'block w-full min-h-[50px] border-b border-bone bg-transparent py-2.5 text-[1.1rem] focus:shadow-[0_1px_0_var(--color-bone)] focus:outline-0 aria-invalid:border-b-3';

/** Collects a name and an idea, then opens WhatsApp with the message already written. */
export default function Booking({ studio, whatsapp, demo }: Props) {
  const estimate = useStore($estimate, fromServer), artist = useStore($artist, fromServer), topic = useStore($topic, fromServer);
  const [name, setName] = useState(''), [idea, setIdea] = useState(''), [tried, setTried] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null), ideaRef = useRef<HTMLTextAreaElement>(null), written = useRef('');

  // A service link fills in the idea, but never overwrites what the visitor typed.
  useEffect(() => {
    if (!topic) return;
    const line = `I'd like to ask about ${topic}.`;
    setIdea((now) => (!now || now === written.current ? line : now));
    written.current = line;
  }, [topic]);

  const noName = tried && !name.trim(), noIdea = tried && !idea.trim();
  const send = (e: SubmitEvent) => {
    e.preventDefault();
    setTried(true);
    if (!name.trim()) return nameRef.current?.focus();
    if (!idea.trim()) return ideaRef.current?.focus();
    const message = [`Hi ${studio}, I'm ${name.trim()}.`, idea.trim(), estimate && `Estimate: ${estimate}`, artist && `Artist: ${artist}`].filter(Boolean).join('\n');
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };
  const chosen = [estimate, artist && `With ${artist}`].filter(Boolean).join('. ');

  return (
    <form onSubmit={send} noValidate className="my-[clamp(34px,4vw,60px)] grid max-w-[560px] gap-[22px]">
      {chosen && <p id="chosen" className="border border-bone/50 px-[18px] py-3.5 font-medium">{chosen}</p>}
      <div>
        <label htmlFor="name" className="font-semibold">Your name</label>
        <input ref={nameRef} id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={noName} aria-describedby={noName ? 'name-error' : undefined} className={input} />
        {noName && <p id="name-error" className="mt-2 font-semibold">Please add your name.</p>}
      </div>
      <div>
        <label htmlFor="idea" className="font-semibold">Your idea</label>
        <textarea ref={ideaRef} id="idea" rows={3} value={idea} onChange={(e) => setIdea(e.target.value)} aria-invalid={noIdea} aria-describedby={noIdea ? 'idea-error' : undefined} className={input} />
        {noIdea && <p id="idea-error" className="mt-2 font-semibold">A few words is enough.</p>}
      </div>
      <button type="submit" className="btn btn-solid md:justify-self-start"><span>Continue on WhatsApp</span><Arrow /></button>
      {demo && <p className="max-w-[34em] text-[.94rem]">Demo: this opens WhatsApp with your message written. The studio’s number gets added when the site goes live.</p>}
    </form>
  );
}
