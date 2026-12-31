import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
const chrome=await launch({chromeFlags:['--headless=new','--no-first-run']});
try{const {lhr}=await lighthouse('http://127.0.0.1:4178/',{port:chrome.port,logLevel:'error',onlyCategories:['performance']});
for(const k of ['largest-contentful-paint','first-contentful-paint','speed-index','cumulative-layout-shift','total-blocking-time','lcp-breakdown-insight','render-blocking-insight','network-dependency-tree-insight']){const a=lhr.audits[k];if(a)console.log(k,a.displayValue||'',JSON.stringify(a.details?.items||[]).slice(0,550));}
}finally{await chrome.kill();}
