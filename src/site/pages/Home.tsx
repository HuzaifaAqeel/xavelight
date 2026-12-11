import { Check, Layers, Zap, Activity } from 'lucide-react';
import HeroRevamp from '../components/HeroRevamp';
import { CTA, Eyebrow, Workflow, Process, FAQ } from '../components/Design';
import ServiceCarousel from '../components/ServiceCarousel';
import Opportunity from '../components/Opportunity';
import BookingSection from '../components/BookingSection';

export default function Home() { return <><HeroRevamp /><ServiceCarousel /><Workflow /><Opportunity /><Process /><section className="hx-section hx-why"><div className="hx-container hx-split"><div data-reveal><Eyebrow>WHY XAVELIGHT</Eyebrow><h2>Built to work.<br /><em>Better together.</em></h2><p>Marketing brings opportunity. Automation keeps the conversation moving. We build them as one system, not separate projects.</p><CTA to="/about" secondary>Meet Xavelight</CTA></div><div className="hx-advantages">{[{ title: 'A connected customer journey.', Icon: Layers }, { title: 'AI that keeps the conversation going.', Icon: Zap }, { title: 'A pipeline with nothing lost.', Icon: Check }, { title: 'Reporting that brings clarity.', Icon: Activity }].map(a => <article className="hx-glass hx-advantage" key={a.title} data-reveal><a.Icon size={23} /><h3>{a.title}</h3></article>)}</div></div></section><BookingSection /><FAQ /></>; }
