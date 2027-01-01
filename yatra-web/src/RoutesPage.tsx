import { ArrowRight, MapPin, Route as RouteIcon } from "lucide-react";
import { SiteFooter, SiteHeader } from "./Launcher";
const routes = [
  ["01", "Traffic Chowk", "Milanchowk", "1.59", "A short run through the centre of town. Make three deliveries and collect a few stories along the way."],
  ["02", "Milanchowk", "Manigram", "6.35", "Take the road out of Butwal toward Manigram, with two roadside stops before your final delivery."],
  ["03", "Manigram", "Bhairahawa", "12.62", "The longest route in GALLI. Settle in for the highway ride and finish your final parcel in Bhairahawa."],
];
export default function RoutesPage() {
  return <><SiteHeader/><main className="subpage"><div className="eyebrow"><RouteIcon size={15}/> THE ROUTE BOOK</div><h1>Take the long way<br/><em>if you like.</em></h1><p className="sub-lede">Three connected rides start in Butwal and head south. Pick a route and get moving.</p><div className="route-list">{routes.map(([n,from,to,km,copy])=><article className="route-row" key={n}><span className="route-number">{n} / ROUTE</span><div><h2>{from}<span> → </span>{to}</h2><p>{copy}</p><a href={`/ride/?ride=${Number(n)-1}`}>Ride this route <ArrowRight size={16}/></a></div><div className="route-km"><strong>{km}</strong><span>km</span></div></article>)}</div><div className="route-note"><MapPin size={18}/><p>Routes are based on mapped streets and road traces. Buildings and scenery in the game are illustrative.</p></div></main><SiteFooter/></>;
}
