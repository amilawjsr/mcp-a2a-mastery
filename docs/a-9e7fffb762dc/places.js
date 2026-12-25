// The fourteen places of Signal Harbour, each on a 320 x 170 stage. Colours follow the theme.
import {PROPS} from './props.js';
const put=(n,x,y,s,c='')=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64" class="${c}">${PROPS[n]}</svg>`;
const p=(c,d)=>`<path class="${c}" d="${d}"/>`,r=(c,x,y,w,h,q=0)=>`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}"/>`,ci=(c,x,y,q)=>`<circle class="${c}" cx="${x}" cy="${y}" r="${q}"/>`;
const wave=(y,c,k='wv1')=>`<g class="${k}">${p(c,`M-40 ${y}q10-7 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0V180H-40z`)}</g>`;
const sea=(y=128)=>wave(y,'pw1')+wave(y+14,'pw2','wv2')+wave(y+29,'pw3');
const sky=r('psky',0,0,320,170),sun=ci('psun',262,38,17),clouds=`<g class="cl">${p('pcl','M40 40h46a9 9 0 0 0-6-16 14 14 0 0 0-26-3 10 10 0 0 0-14 8 6 6 0 0 0 0 11zM196 30h34a7 7 0 0 0-5-12 10 10 0 0 0-19-2 8 8 0 0 0-10 14z')}</g>`;
const out=sky+sun+clouds,room=r('pwall',0,0,320,170)+r('pfl',0,126,320,44)+p('pln','M0 126H320');
const D={
lighthouse:sky+`<g class="beam">${p('pbeam','M160 40L-60-20V70zM160 40L380-20V70z')}</g>`+p('prock','M96 134q20-34 64-34t64 34z')+p('pa','M144 52h32l8 60h-48z')+p('pr','M142.500 66h35l2 15h-39zM138 96h43.500l2 16h-48z')+r('py',147,32,26,20)+p('pr','M142 32l18-16 18 16z')+sea()+`<g class="fog">${p('pfog','M-20 110q40-18 80 0t80 0 80 0 80 0 60 0v26H-20z')}</g>`,
ship:out+sea(118)+`<g class="rock">${p('pa','M156 14v82H88zM166 26v70h54z')+p('pln3','M160 8v96')+p('pr','M70 100h184l-24 40H96z')+p('pa','M80 112h165l-4 7H85z')+ci('py',118,128,5)+ci('py',146,128,5)+ci('py',174,128,5)+ci('py',202,128,5)}</g>`+wave(140,'pw3'),
tower:out+p('prock','M70 140q30-24 90-24t90 24z')+p('pn','M140 124V40h40v84z')+p('pln','M140 52l40 24M180 52l-40 24M140 84l40 24M180 84l-40 24')+r('pr',130,28,60,14,2)+`<g class="wavef">${p('py','M190 14h46v26h-46z')+p('pr','M213 14h23v26h-23z')}</g>`+`<g class="wavef d2">${p('pb','M130 14H84v26h46z')+p('pa','M118 21H96v12h22z')}</g>`+p('pln3','M190 8v34M130 8v34')+sea(132),
warehouse:out+p('pr','M24 70L92 34l68 36zM160 70l68-36 68 36z')+r('pa',30,70,124,62)+r('pa',166,70,124,62)+r('pb',58,88,68,44)+r('pn',194,88,68,44)+p('pln','M58 100h68M58 112h68M194 100h68M194 112h68')+put('crate',140,102,30)+put('crate',154,76,26)+r('pfl',0,130,320,40),
cabin:room+r('pn',34,24,64,56,28)+ci('psky',66,52,22)+p('pw2','M46 58q10-6 20 0t20 0q-4 14-20 14t-20-14z')+r('pn',112,86,150,12,3)+p('pn','M124 98h10v44h-10zM240 98h10v44h-10z')+put('map',140,58,34)+put('candle',206,50,38,'flick'),
bridge:out+p('prock','M0 86h84v84H0zM236 86h84v84h-84z')+sea(134)+p('pn','M70 92Q160 30 250 92v16Q160 50 70 108z')+p('pln','M96 78v18M128 62v18M160 57v18M192 62v18M224 78v18')+put('boat',130,104,50,'bob'),
arch:out+r('pa',60,54,200,82)+p('pr','M50 56L160 14l110 42z')+p('pb','M138 136V96a22 22 0 0 1 44 0v40z')+r('pn',76,64,12,72)+r('pn',106,64,12,72)+r('pn',202,64,12,72)+r('pn',232,64,12,72)+put('stamp',146,24,28)+r('pfl',0,134,320,36),
cave:r('pdark',0,0,320,170)+p('pcave','M0 0h320v170h-40q10-120-120-124T44 170H0z')+p('pcave','M96 40l8 26 8-28zM198 42l7 22 9-20zM150 34l5 16 6-16z')+sea(136)+put('chest',138,90,48)+put('mask',58,70,34,'bob')+put('candle',224,86,36,'flick'),
crane:out+p('pfl','M0 128h320v42H0z')+p('pn','M60 128V28h14v100z')+p('py','M36 22h190v12H36z')+`<g class="swing">${p('pln3','M196 34v34')+r('pr',176,68,42,22,2)}</g>`+p('pb','M116 106h130l-18 26h-94z')+p('pa','M140 92h50v14h-50z')+put('gear',246,84,42,'spin')+put('gear',276,106,30,'spin rev'),
ships:out+sea(112)+`<g class="rock">${put('ship',28,58,84)}</g><g class="rock d2">${put('ship',206,54,88)}</g>`+put('gull',142,20,34,'bob')+wave(134,'pw3'),
book:room+r('pn',30,118,260,14,3)+p('pa','M160 52q-46-18-96-4v66q50-14 96 4 46-18 96-4V48q-50-14-96 4z')+p('pln','M160 52v66M80 64q34-6 66 2M80 78q34-6 66 2M80 92q34-6 66 2M174 66q32-8 66-2M174 80q32-8 66-2')+put('stamp',256,72,42)+put('candle',22,72,42,'flick'),
mast:out+sea(134)+p('pn','M154 6h12v134h-12z')+p('pn','M96 36h128v8H96zM112 78h96v7h-96z')+put('telescope',92,42,34)+put('lamp',143,10,34,'flick')+put('bell',192,46,34,'swing')+put('flag',160,86,34,'')+p('pr','M70 134h180l-14 22H84z'),
hall:room+p('pr','M20 0h26v98q-13-14-26 0zM274 0h26v98q-13-14-26 0z')+r('pn',70,96,180,14,4)+p('pn','M86 110h10v36H86zM224 110h10v36h-10z')+put('scroll',138,56,44)+put('captain',72,42,54)+put('captain',196,42,54)+put('scale',146,8,30),
harbour:out+p('prock','M0 122q60-60 130-28t190-20v96H0z')+sea(136)+put('crane',40,52,56)+put('lighthouse',146,34,58)+put('warehouse',216,56,48)+`<g class="rock">${put('ship',96,108,44)}</g><g class="rock d2">${put('ship',240,112,44)}</g>`
};
export const place=(n,cls='')=>`<svg class="place ${cls}" viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${D[n]}</svg>`;
// the memory picture: the idea's own props, moving, inside its stage's place
const MO=['bob','wob','hop','shiv','grow','swing'];
export function scene(idea,draw){const n=idea.pic.length,h=[...idea.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
  const spots=n>=3?[[30,62,78],[112,34,98],[214,60,80]]:[[52,48,94],[176,42,100]];
  return`<svg class="place scene" viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="back">${D[draw]}</g><rect class="veil" width="320" height="170"/>${idea.pic.slice(0,3).map((x,k)=>{const[a,b,s]=spots[k];return`<ellipse class="shd" cx="${a+s/2}" cy="${b+s+3}" rx="${s*.36}" ry="5"/><g class="${MO[(h+k*5+(h>>k&3))%6]} dl${k}">${put(x,a,b,s)}</g>`}).join('')}</svg>`}
