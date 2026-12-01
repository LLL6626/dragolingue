const fs=require('fs');
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i,i*360/n));const rad=a=>a*Math.PI/180;
const svg=b=>`<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
const leafN=(x,y,rot,s=1,c='#6E9E58')=>`<path d="M0 0 C${5*s} ${-1.6*s} ${11*s} ${-1.4*s} ${15*s} 0 C${11*s} ${1.4*s} ${5*s} ${1.6*s} 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
// flor estrellada de 6 pétalos (de frente), con garganta verde-amarilla
const star=(x,y,s,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`+
 R(6,(i,a)=>`<path d="M0 0 C-2.6 -3 -2.6 -8 0 -11.5 C2.6 -8 2.6 -3 0 0Z" fill="${i%2?'#F6F5EF':'#FFFFFF'}" stroke="#CFCABC" stroke-width="0.55" transform="rotate(${a+30})"/><path d="M0 -2 L0 -8.5" stroke="#E6EED3" stroke-width="0.9" transform="rotate(${a+30})"/>`).join('')+
 `<circle r="2.6" fill="#DDE9B8"/><circle r="1.3" fill="#C6D98A"/>`+R(6,(i,a)=>{const px=4.2*Math.cos(rad(a)),py=4.2*Math.sin(rad(a));return `<path d="M0 0 L${px} ${py}" stroke="#C4CF8E" stroke-width="0.5"/><ellipse cx="${px}" cy="${py}" rx="1" ry="0.55" fill="#F2B200" transform="rotate(${a} ${px} ${py})"/>`}).join('')+`</g>`;
// flor de lado (campana estrellada que mira al costado)
const side=(x,y,s,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C3 -1 6 -2 8 -2" stroke="#7FA567" stroke-width="1.2" fill="none"/>`+
 `<path d="M7 -2 C11 -6 15 -9 19 -9 C17 -6 14 -4 12 -2Z" fill="#F4F3EC" stroke="#CFCABC" stroke-width="0.5"/>`+
 `<path d="M7 -2 C11 2 15 5 19 5 C17 2 14 0 12 -1Z" fill="#F4F3EC" stroke="#CFCABC" stroke-width="0.5"/>`+
 `<path d="M7 -2 C12 -4 17 -4 21 -2 C17 0 12 0 7 -2Z" fill="#FFFFFF" stroke="#CFCABC" stroke-width="0.5"/>`+
 `<path d="M7 -2 C11 -7 13 -11 15 -13 C15 -9 13 -5 10 -2Z" fill="#FFFFFF" stroke="#CFCABC" stroke-width="0.5"/>`+
 `<path d="M7 -2 C11 3 13 7 15 9 C15 5 13 1 10 -1Z" fill="#FFFFFF" stroke="#CFCABC" stroke-width="0.5"/>`+
 `<path d="M7.5 -2 C9 -3 10 -3 11 -2.4 C10 -1.4 9 -1.2 7.5 -2Z" fill="#D7E6A8"/>`+
 [-1.6,0,1.6].map(o=>`<path d="M9 -2 L16 ${-2+o*1.6}" stroke="#C4CF8E" stroke-width="0.45"/><ellipse cx="16.4" cy="${-2+o*1.6}" rx="0.9" ry="0.5" fill="#F2B200"/>`).join('')+`</g>`;
const bud=(x,y,rot,s=1)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C1 -3 1 -7 0 -10 C-1 -7 -1 -3 0 0Z" fill="#E9F0DA" stroke="#B9C9A0" stroke-width="0.5"/></g>`;
const D=svg(`<path d="M22 47 C22 36 23 26 25 14" stroke="#5E8F4A" stroke-width="2" fill="none" stroke-linecap="round"/>`+leafN(22,44,-120,1)+leafN(22,40,-60,0.9)+leafN(22.5,34,-115,0.8)+
 `<path d="M24 22 C20 20 17 18 15 16 M24 18 C27 16 30 13 31 10" stroke="#6E9E58" stroke-width="1.2" fill="none"/>`+star(12,15,1.02,-10)+star(33,8,0.86,15)+star(26,25,0.95,5)+bud(25,13,10,0.9));
const E=svg(`<path d="M24 47 L24 22" stroke="#5E8F4A" stroke-width="2.2" stroke-linecap="round"/>`+leafN(24,45,-125,1.05)+leafN(24,41,-55,1)+leafN(24,36,-122,0.8)+
 side(24,22,1.05,-150)+side(24,20,1.05,-30)+`<path d="M24 22 L24 9" stroke="#6E9E58" stroke-width="1.2"/>`+bud(24,10,0,1));
const prev=`<div class="c"><div class="big">${D}</div><div class="sm"><span>${D}</span><b>124</b></div><i>D</i><small>Varias flores en estrella</small></div><div class="c"><div class="big">${E}</div><div class="sm"><span>${E}</span><b>124</b></div><i>E</i><small>Flores de lado, como en la foto</small></div>`;
fs.writeFileSync('azucena.html',`<!doctype html><meta charset=utf-8><style>@font-face{font-family:B;src:url(/home/claude/dragolingue/web/fonts/baloo2.woff)}@font-face{font-family:N;src:url(/home/claude/dragolingue/web/fonts/nunito.woff)}
body{margin:0;padding:24px;background:#FFF8E6;font-family:N,sans-serif;width:520px}.g{display:flex;gap:16px}.c{flex:1;background:#fff;border:2px solid #EADFC8;border-radius:16px;padding:14px 6px 12px;text-align:center}
.big svg{width:170px;height:170px}.sm{display:inline-flex;align-items:center;gap:4px;background:#F4F1E8;border-radius:99px;padding:2px 10px 2px 6px;margin:6px 0;font-weight:800;font-size:15px}.sm svg{width:24px;height:24px}
i{display:block;font-family:B;font-style:normal;font-weight:800;font-size:22px;color:#C8231B}small{color:#5B6166;font-size:13px}</style><div class="g">${prev}</div>`);
fs.writeFileSync('azucena.json',JSON.stringify({D,E}));
