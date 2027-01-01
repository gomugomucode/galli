import { ArrowDownRight, ArrowRight, Bike, MapPin, Route, Sparkles } from "lucide-react";

const rides = [
  { n: "01", title: "City run", from: "Traffic Chowk", to: "Milanchowk", km: "1.59", info: "A quick ride through the heart of Butwal." },
  { n: "02", title: "Southbound", from: "Milanchowk", to: "Manigram", km: "6.35", info: "Leave the city behind and follow the road south." },
  { n: "03", title: "The long road", from: "Manigram", to: "Bhairahawa", km: "12.62", info: "Take on the longest delivery route." },
];

export function SiteHeader() {
  return <header className="site-head"><a className="wordmark" href="/" aria-label="Galli home">GALLI<span> / BUTWAL</span></a><nav aria-label="Main navigation"><a href="/routes/">Routes</a><a href="/about/">About</a><a className="nav-ride" href="/ride/">Play the game <ArrowRight size={16} /></a></nav></header>;
}

export function SiteFooter() {
  return <footer className="site-foot"><a className="wordmark" href="/">GALLI<span> / BUTWAL</span></a><p>A little game about the roads and stories of Butwal.</p><a href="/ride/">Start a ride <ArrowRight size={15} /></a></footer>;
}

export default function Launcher() {
  return <><SiteHeader /><main>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="live-dot" /> A LOCAL RIDE, BUILT FOR BUTWAL</div><h1>Find your way<br />through <em>Butwal.</em></h1><p className="hero-lede">Ride the streets, make a few deliveries, and meet the people who make this city feel like home.</p><div className="hero-actions"><a className="button-primary" href="/ride/">Take a ride <ArrowRight size={18} /></a><a className="text-link" href="#routes">Explore the routes <ArrowDownRight size={17} /></a></div><div className="hero-note"><Bike size={17} /><span>Free to play · No account needed</span></div></div>
      <a className="ride-preview" href="/ride/" aria-label="Play Galli in Butwal"><img src="/ride/butwal-ride.jpg" alt="Galli rider beside the shops at Traffic Chowk" width="1440" height="840" fetchPriority="high"/><span><MapPin size={16}/> Traffic Chowk · बुटवल</span><strong>Play in 3D <ArrowRight size={18}/></strong></a>
    </section>
    <section className="route-section" id="routes"><div className="section-heading"><div><div className="eyebrow"><Route size={15}/> PICK A ROAD</div><h2>Three rides.<br/><em>One hometown.</em></h2></div><p>Start with the busy city streets or keep heading south. Every route has deliveries to make along the way.</p></div><div className="route-grid">{rides.map(r=><a className="route-card" href={`/ride/?ride=${Number(r.n)-1}`} key={r.n}><div className="route-top"><span className="route-number">{r.n} / ROUTE</span><span className="route-arrow"><ArrowRight size={18}/></span></div><h3>{r.title}</h3><p className="route-blurb">{r.info}</p><div className="route-path"><span>{r.from}</span><span className="path-line"/><span>{r.to}</span></div><div className="route-distance"><strong>{r.km}</strong><span>km</span></div></a>)}</div><div className="section-bottom"><span>3 deliveries on each route</span><a href="/ride/">See you out there <ArrowRight size={15}/></a></div></section>
    <section className="story-band"><div className="story-mark"><Sparkles size={20}/><span>THE CITY, IN THE DETAILS</span></div><div><h2>More than a ride.</h2><p>Stop for a delivery. Talk with a local. Pick up a story about Butwal, from the old market lanes to Jitgadhi.</p></div><a className="button-light" href="/about/">Get to know GALLI <ArrowRight size={16}/></a></section>
    <section className="last-call"><span className="eyebrow">THE ROAD IS OPEN</span><h2>Ready when<br/><em>you are.</em></h2><a className="button-primary" href="/ride/">Start playing <ArrowRight size={17}/></a></section>
  </main><SiteFooter/></>;
}
