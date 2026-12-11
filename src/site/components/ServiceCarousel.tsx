import { CTA, Eyebrow } from './Design';
import ServiceAccordion from './ServiceAccordion';

export default function ServiceCarousel() {
  return <section className="hx-section hx-services-showcase"><div className="hx-container hx-heading" data-reveal><Eyebrow>OUR SERVICES</Eyebrow><h2>From first click to<br /><em className="hx-light-green">repeat customer.</em></h2><p>Ads, website, leads and follow-up. One connected system.</p></div><ServiceAccordion /><div className="hx-carousel-bottom hx-container" style={{ justifyContent: 'center' }}><CTA to="/services">Explore Our Services</CTA></div></section>;
}
