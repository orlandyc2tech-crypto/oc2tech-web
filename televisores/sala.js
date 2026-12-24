/* Sala en 3D del selector de televisores. Módulo: se carga solo si el navegador
   tiene WebGL 2. Medidas en metros. x = izquierda/derecha, y = altura, z = distancia a la pared de la tele.

   La pantalla es una simulación: el contenido se dibuja en una textura aparte y otro
   programa le suma lo que hace cada panel (halos, negro gris, pérdida de lado) y el
   reflejo real de la ventana y la lámpara según dónde esté la cámara. */
import * as T from "../lib/three/three-oc2.min.js";

const X = 2.75, H = 2.65, L = 6.7, ZTV = 0.2, NARANJA = 0xff7a1a;
const FUNDIDO = "float h1(float n){return fract(sin(n)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float caja(vec2 p,vec2 c,vec2 m,float s){vec2 d=abs(p-c)-m;return 1.-smoothstep(-s,s,max(d.x,d.y));} float disco(vec2 p,vec2 c,float r,float s){return 1.-smoothstep(r-s,r+s,length(p-c));}";
const VERT = "varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";

/* Contenido: 0 película de noche, 1 partido, 2 juego de carreras, 3 noticias. Colores lineales, guardados con raíz. */
const CONTENIDO = `precision highp float;varying vec2 vUv;uniform float t;uniform int que;${FUNDIDO}
float sierra(float x,float k,float a){return n1(x*k)*a+n1(x*k*2.3+7.)*a*.45+n1(x*k*5.1+3.)*a*.2+n1(x*k*13.)*a*.06;}
vec3 cielo(vec2 p){vec3 c=mix(vec3(.007,.02,.05),vec3(.0,.0004,.002),smoothstep(.35,1.,p.y));vec2 g=p*vec2(1.78,1.)*46.;float e=h2(floor(g));vec2 o=fract(g)-.5-(vec2(h2(floor(g)+3.),h2(floor(g)+9.))-.5)*.6;c+=step(.955,e)*smoothstep(.13,.0,length(o))*(.45+.4*sin(t*1.5+e*90.))*vec3(.8,.9,1.)*2.;
 vec2 q=(p-vec2(.70,.77))*vec2(1.78,1.);float d=length(q);c+=vec3(.08,.13,.2)*exp(-d*9.)*.8;float l=1.-smoothstep(.071,.075,d);c=mix(c,vec3(1.,.95,.84)*(.72+.28*n2(q*34.)),l);return c;}
vec3 monte(vec2 p,vec3 c){float a=.50+sierra(p.x+3.,2.2,.17)-.05;c=mix(c,vec3(.006,.016,.03)+vec3(.03,.05,.07)*smoothstep(a-.03,a,p.y),1.-smoothstep(a-.002,a+.002,p.y));
 a=.41+sierra(p.x+11.,3.4,.13);c=mix(c,vec3(.006,.017,.03),1.-smoothstep(a-.002,a+.002,p.y));
 a=.345+sierra(p.x+23.,2.,.045)+.035*pow(abs(fract(p.x*38.+n1(p.x*30.))-.5)*2.,1.4)*(.4+n1(p.x*19.));c=mix(c,vec3(.0015,.004,.006),1.-smoothstep(a-.002,a+.002,p.y));return c;}
vec3 peli(vec2 p){float o=.33;vec2 q=p;float agua=step(p.y,o);if(agua>.5){float k=o-p.y;q.y=o+k*1.25;q.x+=(n2(vec2(p.x*9.,k*130.-t*1.1))-.5)*.045*(.2+k*5.);}
 vec3 c=monte(q,cielo(q));if(agua>.5)c=c*.55+vec3(.0,.003,.008);vec2 b=vec2(.235,.365);
 c=mix(c,vec3(.004,.006,.008),caja(p,b,vec2(.03,.022),.001));c=mix(c,vec3(1.,.42,.1)*1.1,caja(p,b+vec2(-.008,-.002),vec2(.006,.009),.001)+caja(p,b+vec2(.012,-.002),vec2(.006,.009),.001));
 c+=vec3(1.,.36,.08)*.35*exp(-pow((p.x-.235)*55.,2.))*agua*exp(-(o-p.y)*11.)*(.5+.5*sin(p.y*420.+t*3.));return c;}
vec3 partido(vec2 p){float hz=.74;vec3 c;if(p.y>hz){vec2 g=vec2(p.x*150.,p.y*95.);float f=h2(floor(g));vec3 r=f<.4?vec3(.55,.06,.05):f<.62?vec3(.75):f<.8?vec3(.04,.1,.35):vec3(.08);c=r*(.35+.35*h2(floor(g)+floor(t*2.)*.5))*smoothstep(1.06,.78,p.y);c=mix(c,vec3(.02,.06,.2),caja(p,vec2(.5,hz+.018),vec2(1.,.018),.002));c=mix(c,vec3(1.,.4,.05),caja(vec2(fract(p.x*4.-t*.05),p.y),vec2(.4,hz+.018),vec2(.22,.006),.002));return c;}
 float z=.55/(hz+.10-p.y);float x=(p.x-.5+.05*sin(t*.25))*z*2.1;vec2 s=vec2(x,z);float fr=step(.5,fract(s.x*1.15));c=mix(vec3(.035,.19,.03),vec3(.055,.27,.045),fr)*(.86+.28*n2(s*vec2(60.,90.)));
 float w=.012*z;float li=1.-smoothstep(w,w*1.7,abs(s.x));li=max(li,1.-smoothstep(w,w*1.7,abs(length((s-vec2(0,1.35))*vec2(1.,1.5))-.55)));li=max(li,1.-smoothstep(w*1.5,w*3.,abs(s.y-4.4)));li=max(li,1.-smoothstep(w,w*2.,abs(s.y-.72)));c=mix(c,vec3(.8),li*.85);
 for(int i=0;i<13;i++){float f=float(i);vec2 b=vec2((h1(f*3.1)-.5)*3.6+.25*sin(t*(.5+h1(f))+f*2.),.78+h1(f*7.7)*2.6+.1*cos(t*.8+f));float e=1./b.y;vec2 o=vec2(.5-.05*sin(t*.25)+b.x*e/2.1,hz+.10-.55*e);if(o.y>hz)continue;float a=.145*e;vec2 q=(p-o)*vec2(1.78,1.);
  c*=1.-.55*(1.-smoothstep(.4,1.,length((q-vec2(a*.35,0.))/vec2(a*.75,a*.12))));vec3 k=i==0?vec3(.9,.75,.05):mod(f,2.)<.5?vec3(.75,.05,.04):vec3(.85);float pz=sin(t*7.+f*2.)*a*.12;
  c=mix(c,vec3(.35,.18,.1),max(caja(q,vec2(-a*.1+pz,a*.2),vec2(a*.05,a*.2),a*.03),caja(q,vec2(a*.1-pz,a*.2),vec2(a*.05,a*.2),a*.03)));c=mix(c,k*.55,caja(q,vec2(0,a*.45),vec2(a*.17,a*.1),a*.03));c=mix(c,k,caja(q,vec2(0,a*.72),vec2(a*.18,a*.2),a*.04));c=mix(c,vec3(.3,.15,.08),disco(q,vec2(0,a*1.05),a*.12,a*.03));}
 vec2 bp=vec2(.52+.2*sin(t*.55),.40+.09*sin(t*.9));c=mix(c,vec3(1.),disco(p*vec2(1.78,1.),bp*vec2(1.78,1.),.009,.002));
 c=mix(c,vec3(.008,.02,.06),caja(p,vec2(.17,.915),vec2(.12,.034),.001));c=mix(c,vec3(.75,.04,.03),caja(p,vec2(.063,.915),vec2(.008,.034),.001));c=mix(c,vec3(.85),caja(p,vec2(.277,.915),vec2(.008,.034),.001));c=mix(c,vec3(.9),max(max(caja(p,vec2(.105,.915),vec2(.022,.008),.001),caja(p,vec2(.235,.915),vec2(.022,.008),.001)),max(caja(p,vec2(.157,.915),vec2(.005,.016),.001),caja(p,vec2(.183,.915),vec2(.005,.016),.001))));return c;}
vec3 juego(vec2 p){float hz=.56;vec3 c=mix(vec3(1.,.33,.07),vec3(.02,.09,.2),smoothstep(hz,.98,p.y));vec2 q=(p-vec2(.5,.62))*vec2(1.78,1.);c=mix(c,vec3(1.,.85,.5)*1.1,disco(q,vec2(0),.085,.004));c+=vec3(1.,.45,.12)*.5*exp(-length(q)*4.5);
 float cx=floor(p.x*34.);float al=hz+.03+.2*h1(cx)*smoothstep(.02,.35,abs(p.x-.5));if(p.y<al&&p.y>hz-.01){c=vec3(.012,.028,.05);vec2 g=vec2(p.x*34.*4.,p.y*90.);if(h2(floor(g))>.62&&fract(g.x)>.25&&fract(g.y)>.35)c=vec3(1.,.6,.2)*.55;}
 if(p.y<hz){float z=.16/(hz-p.y+.004);float cv=.045*sin(t*.35)*z*.6;float x=(p.x-.5)*z*2.4-cv*z*.35;float av=z*3.+t*5.;float hr=1.62;c=mix(vec3(.03,.05,.06),vec3(.05,.075,.085),step(.5,fract(av*.25)))*(.7+.5*n2(vec2(x*8.,av*3.)));
  if(abs(x)<hr){c=vec3(.028,.032,.042)*(.85+.3*n2(vec2(x*30.,av*20.)));c+=vec3(.45,.15,.04)*exp(-pow(x*1.6,2.))*smoothstep(2.,.0,abs(z-1.5))*.35;c=mix(c,vec3(.85,.8,.65),step(abs(abs(x)-.53),.03)*step(.5,fract(av*.4)));}
  c=mix(c,mix(vec3(.8,.05,.03),vec3(.85),step(.5,fract(av*.8))),step(abs(abs(x)-hr),.1));c=mix(c,vec3(.55,.22,.08),smoothstep(3.,14.,z)*.8);}
 float ln=fract(t*.8);for(int i=0;i<4;i++){float f=(float(i)+1.-ln);float e=1./(f*f*.7+.25);for(int s=-1;s<2;s+=2){vec2 b=vec2(.5+float(s)*.33*e,hz);c=mix(c,vec3(.01),caja(p,b+vec2(0,.12*e),vec2(.003*e,.24*e),.001));c=mix(c,vec3(.2,.9,1.),caja(p,b+vec2(-float(s)*.03*e,.35*e),vec2(.035*e,.007*e),.001));}}
 vec2 k=(p-vec2(.5+.03*sin(t*.7),.17))*vec2(1.78,1.);c*=1.-.8*(1.-smoothstep(.6,1.1,length((k+vec2(0,.085))/vec2(.21,.03))));c=mix(c,vec3(.006),max(caja(k,vec2(-.125,-.065),vec2(.03,.035),.004),caja(k,vec2(.125,-.065),vec2(.03,.035),.004)));vec3 az=mix(vec3(.01,.09,.35),vec3(.05,.3,.8),smoothstep(-.05,.07,k.y));
 c=mix(c,az,caja(k,vec2(0,-.02),vec2(.165-.1*max(k.y,0.),.042),.006));c=mix(c,az*.85,caja(k,vec2(0,.045),vec2(.125-.55*max(k.y-.02,0.),.036),.005));c=mix(c,vec3(.01,.015,.025),caja(k,vec2(0,.047),vec2(.105-.55*max(k.y-.02,0.),.024),.005));c=mix(c,az*1.1,caja(k,vec2(0,.098),vec2(.15,.006),.003));c=mix(c,vec3(1.,.03,.01)*1.2,max(caja(k,vec2(-.12,-.006),vec2(.034,.009),.003),caja(k,vec2(.12,-.006),vec2(.034,.009),.003)));c=mix(c,vec3(.7),caja(k,vec2(0,-.034),vec2(.032,.01),.002));
 c=mix(c,vec3(.0,.01,.02),caja(p,vec2(.88,.1),vec2(.085,.014),.001));c=mix(c,vec3(1.,.45,.05),caja(p,vec2(.845+.02*sin(t),.1),vec2(.045+.02*sin(t),.009),.001));c=mix(c,vec3(.9),max(caja(p,vec2(.06,.92),vec2(.028,.012),.001),caja(p,vec2(.05,.88),vec2(.018,.007),.001)*.6));return c;}
vec3 noti(vec2 p){vec3 c=mix(vec3(.01,.05,.16),vec3(.03,.16,.4),p.y);vec2 g=fract(p*vec2(9.,5.)+vec2(t*.02,0.));c+=vec3(.02,.09,.2)*step(.93,max(g.x,g.y));c=mix(c,vec3(.05,.24,.5)*(.6+.5*n2(p*vec2(12.,8.)+t*.1)),caja(p,vec2(.72,.62),vec2(.2,.22),.002));
 float la=n2(p*vec2(14.,9.)+4.);c=mix(c,vec3(.12,.5,.55),caja(p,vec2(.72,.62),vec2(.19,.205),.002)*smoothstep(.5,.54,la));vec2 q=(p-vec2(.3,.3))*vec2(1.78,1.);q.x+=.004*sin(t*1.3);
 c=mix(c,vec3(.015,.02,.045),1.-smoothstep(.95,1.02,length((q-vec2(0,-.06))/vec2(.21,.27))));c=mix(c,vec3(.85),caja(q,vec2(0,.13),vec2(.035-.12*max(.17-q.y,0.),.07),.004));c=mix(c,vec3(.7,.05,.03),caja(q,vec2(0,.1),vec2(.012,.08),.003));c=mix(c,vec3(.42,.21,.12),caja(q,vec2(0,.215),vec2(.033,.05),.01));c=mix(c,vec3(.03,.015,.01),1.-smoothstep(.95,1.03,length((q-vec2(0,.345))/vec2(.088,.105))));c=mix(c,vec3(.55,.29,.17),1.-smoothstep(.95,1.03,length((q-vec2(0,.315))/vec2(.072,.098))));
 c=mix(c,vec3(.02,.03,.07),step(p.y,.09));c=mix(c,vec3(.75,.75,.78),caja(p,vec2(.5,.165),vec2(.45,.06),.001));c=mix(c,vec3(.85,.16,.02),caja(p,vec2(.11,.165),vec2(.06,.06),.001));for(int i=0;i<7;i++){float f=float(i);c=mix(c,vec3(.03,.05,.1),caja(p,vec2(.235+f*.095,.18),vec2(.02+.02*h1(f),.014),.001));c=mix(c,vec3(.6),caja(vec2(fract(p.x+t*.03),p.y),vec2(.08+f*.14,.05),vec2(.025+.025*h1(f+4.),.009),.001));}return c;}
void main(){vec3 c=que==0?peli(vUv):que==1?partido(vUv):que==2?juego(vUv):noti(vUv);gl_FragColor=vec4(sqrt(clamp(c/1.3,0.,1.)),1.);}`;

/* Panel: brillo, negro, halo, pérdida de lado y reflejos */
const PANTALLA = `precision highp float;varying vec2 vUv;varying vec3 vP;uniform sampler2D img;uniform vec3 ojo,lamp;uniform float gan,negro,halo,lado,sat,mate,refl,amb,uL,uF,uLamp;uniform vec4 vL,vF;uniform float zF,xL;
vec3 lee(float l){vec3 c=textureLod(img,vUv,l).rgb;return c*c*1.3;}
float vent(vec2 q,vec4 r,float s){vec2 d=abs(q-r.xy)-r.zw;float a=1.-smoothstep(-s,s,max(d.x,d.y));vec2 m=abs(q-r.xy);float cr=min(m.x,m.y);return a*mix(1.,smoothstep(.02,.05,cr),1.-mate);}
void main(){vec3 V=normalize(vP-ojo);float cosv=abs(V.z);vec3 c=lee(0.);
 float zona=max(dot(lee(4.6),vec3(.3,.5,.2)),dot(lee(5.6),vec3(.3,.5,.2)));vec3 hc=mix(vec3(zona)*vec3(.75,.88,1.1),lee(5.),.5);
 float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,sat);float f=smoothstep(.97,.45,cosv)*lado;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.05,.98,1.02),f*.45)*(1.-f*.3);
 vec3 o=c*gan+hc*halo*(1.+f*3.)+vec3(.72,.85,1.1)*negro*(1.+f*2.);
 vec3 R=vec3(V.xy,-V.z);float s=mix(.015,.75,mate);float b=0.;float zz=(zF-vP.z)/max(R.z,.001);b+=vent((vP+R*zz).xy,vF,s)*uF;if(R.x<-.001){float k=(xL-vP.x)/R.x;b+=vent((vP+R*k).zy,vL,s)*uL;}
 vec3 aL=lamp-vP;float dl=length(cross(aL,R));float rl=mix(.17,.62,mate);vec3 rf=vec3(.82,.92,1.)*b+vec3(1.,.72,.42)*uLamp*(1.-smoothstep(rl*.55,rl,dl))*mix(1.,.28,mate)*step(0.,dot(aL,R));
 float fr=1.+3.*pow(1.-cosv,4.);o+=rf*refl*fr+vec3(.85,.93,1.)*amb;o=o/(1.+.12*o);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);}`;

const LUCES = {
  oscura: { env: .1, hemi: .22, sol: 0, lamp: 0, tele: 5, exp: 1, cielo: 0x0a1730, uL: .02, uF: .02, amb: .0006, gan: 1 },
  lampara: { env: .3, hemi: .45, sol: 0, lamp: 15, tele: 2.4, exp: 1, cielo: 0x14264a, uL: .03, uF: .03, amb: .006, gan: .98 },
  clara: { env: .42, hemi: 1, sol: 6, lamp: 0, tele: .3, exp: 1, cielo: 0xcfe6ff, uL: 1, uF: .06, amb: .035, gan: .62 },
  frente: { env: .42, hemi: 1, sol: 6, lamp: 0, tele: .3, exp: 1, cielo: 0xcfe6ff, uL: .12, uF: 1, amb: .045, gan: .62 }
};

export function crearSala(cont, op) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  let razon = Math.min(devicePixelRatio || 1, 2);
  R.setPixelRatio(razon); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const lienzo = R.domElement; lienzo.setAttribute("aria-hidden", "true"); cont.prepend(lienzo);
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .05, 60);
  const pm = new T.PMREMGenerator(R); esc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture;

  /* ---------- Texturas dibujadas aquí mismo ---------- */
  let semilla = 7; const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  function tela(w, h, f, rx = 1, ry = 1, color = true) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (color) t.colorSpace = T.SRGBColorSpace; return t;
  }
  const veta = (g, x, y, w, h, tono) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = `hsl(${tono[0] + az() * 5},${tono[1]}%,${tono[2] + az() * 8}%)`; g.fillRect(x, y, w, h); for (let i = 0; i < h / 2.2; i++) { g.strokeStyle = `rgba(${az() < .6 ? "50,25,8" : "255,225,180"},${.03 + az() * .07})`; g.lineWidth = .6 + az() * 1.6; const yy = y + az() * h, a = az() * 5; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w * .3, yy + a, x + w * .6, yy - a, x + w, yy + a * .4); g.stroke(); } g.restore(); };
  const piso = tela(1024, 1024, (g, w, h) => { for (let f = 0; f < 8; f++) { let x = -az() * 500; while (x < w) { const l = 330 + az() * 260; veta(g, x, f * h / 8, l, h / 8, [29, 40, 50]); g.fillStyle = "rgba(35,18,6,.55)"; g.fillRect(x, f * h / 8, 1.6, h / 8); x += l; } g.fillStyle = "rgba(35,18,6,.5)"; g.fillRect(0, f * h / 8, w, 1.8); } }, 2, 2.4);
  const nogal = tela(512, 256, (g, w, h) => veta(g, 0, 0, w, h, [22, 34, 25]));
  const ruido = tela(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = 110 + ((x / 2 + y / 2) % 2) * 45 + az() * 70; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2); } }, 5, 5, false);
  const alfTex = tela(768, 512, (g, w, h) => { g.fillStyle = "#d8dde2"; g.fillRect(0, 0, w, h); g.fillStyle = "#23406b"; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26); g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h); g.strokeStyle = "#8ba0bb"; g.lineWidth = 7; for (let i = -4; i < 14; i++) { g.beginPath(); g.moveTo(i * 96, 46); g.lineTo(i * 96 + 210, h / 2); g.lineTo(i * 96, h - 46); g.stroke(); } g.globalAlpha = .12; for (let i = 0; i < 16000; i++) { g.fillStyle = az() < .5 ? "#000" : "#fff"; g.fillRect(az() * w, az() * h, 2, 2); } });
  const sombraTex = tela(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 8, 64, 64, 64); d.addColorStop(0, "rgba(0,0,0,.85)"); d.addColorStop(.55, "rgba(0,0,0,.38)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const vista = noche => tela(256, 256, (g) => { const d = g.createLinearGradient(0, 0, 0, 256); (noche ? ["#071226", "#14264a", "#243b63"] : ["#8fc4ff", "#cfe6ff", "#f4f8ff"]).forEach((c, i) => d.addColorStop(i / 2, c)); g.fillStyle = d; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 11; i++) { const h = 40 + az() * 90, x = i * 26 - 8; g.fillStyle = noche ? "#0b1730" : `rgba(120,150,190,${.35 + az() * .3})`; g.fillRect(x, 256 - h, 24, h); if (noche) for (let k = 0; k < 9; k++) { if (az() < .5) { g.fillStyle = "#ffbe6b"; g.fillRect(x + 3 + (k % 3) * 7, 260 - h + (k / 3 | 0) * 13, 4, 6); } } } });
  const cuadroTex = k => tela(256, 340, (g) => { g.fillStyle = "#f1ebdf"; g.fillRect(0, 0, 256, 340); if (k) { g.fillStyle = "#ff7a1a"; g.beginPath(); g.arc(150, 120, 52, 0, 7); g.fill(); g.fillStyle = "#17386b"; g.beginPath(); g.moveTo(24, 300); g.lineTo(110, 150); g.lineTo(160, 220); g.lineTo(195, 180); g.lineTo(232, 300); g.fill(); } else { ["#17386b", "#4d8dff", "#ff7a1a", "#0a1f44"].forEach((c, i) => { g.fillStyle = c; g.fillRect(40 + i * 46, 70 + i * 34, 38, 200 - i * 34); }); } });

  /* ---------- Materiales y ayudas ---------- */
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });
  const mPared = M(0xc9cfd6, { roughness: .95 }), mZocalo = M(0xeef1f4), mNogal = M(0xffffff, { map: nogal, roughness: .55 }), mNegro = M(0x0b0c0f, { roughness: .35, metalness: .4 }), mMetal = M(0x2a2d33, { roughness: .35, metalness: .8 });
  const mSofa = M(0x35527d, { bumpMap: ruido, bumpScale: .9, roughness: .95 }), mCojin = M(0x3d5c8a, { bumpMap: ruido, bumpScale: .9, roughness: .95 }), mNar = M(0xf0721a, { bumpMap: ruido, bumpScale: .8, roughness: .9 }), mCrema = M(0xe6e0d4, { bumpMap: ruido, bumpScale: .8, roughness: .95 });
  const grupo = (x = 0, y = 0, z = 0, p = esc) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  function malla(geo, mat, x, y, z, p = esc, sombra = true) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; p.add(m); return m; }
  const caja = (w, h, d, mat, x, y, z, p, r = .015) => malla(new T.RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z, p);
  const cil = (a, b, h, mat, x, y, z, p, n = 32) => malla(new T.CylinderGeometry(a, b, h, n), mat, x, y, z, p);
  const contacto = (w, d, x, z, p = esc, op = .5) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: sombraTex, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); m.renderOrder = 1; p.add(m); return m; };

  /* ---------- Cuarto ---------- */
  const corte = new T.Plane(new T.Vector3(0, 0, -1), L); R.localClippingEnabled = true;
  const losa = caja(X * 2 + .24, .16, 1, M(0x0d2a55, { roughness: .6 }), 0, -.085, .5, esc, .004); losa.castShadow = false;
  const suelo = malla(new T.PlaneGeometry(X * 2, L), M(0xffffff, { map: piso, roughness: .5, clippingPlanes: [corte] }), 0, 0, L / 2, esc, false); suelo.rotation.x = -Math.PI / 2;
  const alf = malla(new T.PlaneGeometry(3.3, 2.5), M(0xffffff, { map: alfTex, roughness: 1 }), 0, .008, 1.9, esc, false); alf.rotation.x = -Math.PI / 2;
  caja(X * 2 + .24, H, .12, mPared, 0, H / 2, -.06, esc, .004);
  const hueco = (w, h, cx, cy, hw, hh) => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath(); const a = new T.Path(); a.moveTo(cx - hw, cy - hh); a.lineTo(cx - hw, cy + hh); a.lineTo(cx + hw, cy + hh); a.lineTo(cx + hw, cy - hh); a.closePath(); s.holes.push(a); return s; };
  const vL = { c: 2.75, y: 1.5, w: 1.05, h: .72 }, vF = { c: 0, y: 1.5, w: 1.25, h: .72 };
  const izq = malla(new T.ExtrudeGeometry(hueco(L, H, L - vL.c, vL.y, vL.w, vL.h), { depth: .12, bevelEnabled: false }), M(0xc9cfd6, { roughness: .95, clippingPlanes: [corte] }), -X, 0, L); const tapa = caja(.12, H, .012, mPared, -X - .06, H / 2, L, esc, .001); izq.rotation.y = Math.PI / 2; izq.position.set(-X - .12, 0, L);
  /* La pared de atrás y la derecha solo se ven desde adentro */
  const mDentro = M(0xc9cfd6, { roughness: .95, shadowSide: T.DoubleSide });
  const atras = malla(new T.ShapeGeometry(hueco(X * 2, H, X, vF.y, vF.w, vF.h)), mDentro, X, 0, L); atras.rotation.y = Math.PI;
  const der = malla(new T.PlaneGeometry(L, H), mDentro, X, H / 2, L / 2); der.rotation.y = -Math.PI / 2;
  const techo = malla(new T.PlaneGeometry(X * 2 + .3, L + .3), M(0xe9edf1, { shadowSide: T.DoubleSide }), 0, H, L / 2); techo.rotation.x = Math.PI / 2;
  caja(X * 2, .09, .02, mZocalo, 0, .045, .01, esc, .004); const zocIzq = caja(.02, .09, L, mZocalo, -X + .01, .045, L / 2, esc, .004);
  const cieloDia = vista(false), cieloNoche = vista(true), mCielo = new T.MeshBasicMaterial({ map: cieloDia, toneMapped: false });
  const v1 = malla(new T.PlaneGeometry(vL.w * 2.6, vL.h * 2.6), mCielo, -X - .5, vL.y, vL.c, esc, false); v1.rotation.y = Math.PI / 2;
  const v2 = malla(new T.PlaneGeometry(vF.w * 2.4, vF.h * 2.5), mCielo, 0, vF.y, L + .4, esc, false); v2.rotation.y = Math.PI;
  function marco(v, p) { const m = mZocalo; [[0, v.h], [0, -v.h]].forEach(([, y]) => caja(v.w * 2 + .1, .06, .1, m, 0, y, 0, p, .01)); [-v.w, 0, v.w].forEach(x => caja(.05, v.h * 2, .08, m, x, 0, 0, p, .01)); caja(v.w * 2, .035, .05, m, 0, 0, 0, p, .008); caja(v.w * 2 + .24, .035, .2, m, 0, -v.h - .04, .06, p, .01); }
  const mL = grupo(-X - .02, vL.y, vL.c); mL.rotation.y = Math.PI / 2; marco(vL, mL);
  const mF = grupo(0, vF.y, L - .03); mF.rotation.y = Math.PI; marco(vF, mF);
  /* Cortinas onduladas */
  function cortina(x, z, ancho, giro) { const g = new T.PlaneGeometry(ancho, 2.3, 60, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) / ancho * Math.PI * 13) * .035); g.computeVertexNormals(); const m = malla(g, M(0xdfe5ec, { side: T.DoubleSide, roughness: 1 }), x, 1.2, z); m.rotation.y = giro; return m; }
  const c1 = cortina(-X + .09, vL.c - vL.w - .28, .5, Math.PI / 2), c2 = cortina(-X + .09, vL.c + vL.w + .28, .5, Math.PI / 2); const barraC = cil(.012, .012, 3.3, mMetal, -X + .09, 2.37, vL.c); barraC.rotation.x = Math.PI / 2;

  /* Panel de listones detrás de la tele */
  const nL = 46, lis = new T.InstancedMesh(new T.BoxGeometry(.045, H - .1, .03), mNogal, nL), mt = new T.Matrix4(); for (let i = 0; i < nL; i++) { mt.setPosition((i - (nL - 1) / 2) * .074, H / 2 + .045, .035); lis.setMatrixAt(i, mt); } lis.receiveShadow = true; lis.castShadow = true; esc.add(lis);
  malla(new T.PlaneGeometry(nL * .074, H - .1), M(0x120d0a), 0, H / 2 + .045, .008, esc, false);

  /* Mueble, consola, barra de sonido, plantas, cuadros */
  const zMesa = grupo(0, 0, .27);
  caja(2.3, .3, .42, mNogal, 0, .3, 0, zMesa, .02); [-.76, 0, .76].forEach(x => caja(.74, .235, .015, M(0x4b3324, { map: nogal, roughness: .5 }), x, .3, .212, zMesa, .006)); [-1, 1].forEach(x => [-.14, .14].forEach(z => cil(.016, .011, .16, mMetal, x, .08, z, zMesa))); contacto(2.8, .95, 0, .3);
  const consola = grupo(.86, .45, .06, zMesa); caja(.1, .3, .26, M(0xeef1f5, { roughness: .4 }), 0, .155, 0, consola, .03); caja(.045, .305, .265, mNegro, 0, .156, 0, consola, .02);
  const mando = grupo(.6, .475, .13, zMesa); caja(.13, .035, .06, M(0xeef1f5, { roughness: .4 }), 0, 0, 0, mando, .017); [-.055, .055].forEach(x => { const m = caja(.036, .034, .09, M(0xeef1f5, { roughness: .4 }), x, -.003, .025, mando, .016); m.rotation.y = x * 5; }); [-.028, .028].forEach(x => cil(.012, .012, .02, mNegro, x, .02, .014, mando, 16));
  caja(.95, .055, .09, mNegro, -.12, .48, .14, zMesa, .02);
  const libros = grupo(-.98, .452, 0, zMesa); [[0x17386b, .2], [NARANJA, .17], [0xe6e0d4, .19]].forEach(([c, w], i) => caja(w, .03, .15, M(c), 0, .016 + i * .031, 0, libros, .004));
  function planta(x, z, e) {
    const g = grupo(x, 0, z); g.scale.setScalar(e); malla(new T.LatheGeometry([[0, 0], [.13, 0], [.17, .3], [.155, .3], [.145, .27], [0, .27]].map(a => new T.Vector2(...a)), 40), M(0xe9e4da, { roughness: .6, side: T.DoubleSide }), 0, 0, 0, g);
    const h = new T.PlaneGeometry(.17, .52, 6, 12), a = h.attributes.position; for (let i = 0; i < a.count; i++) { const v = a.getY(i) / .52 + .5, u = a.getX(i) / .085; a.setXYZ(i, u * .085 * Math.pow(Math.sin(Math.PI * Math.min(.98, v * .93 + .05)), .75), v * .52, -v * v * .24 + Math.abs(u) * .028); } h.computeVertexNormals();
    [0x2f6b3d, 0x3c8049, 0x285a35].forEach((c, k) => { const mm = M(c, { side: T.DoubleSide, roughness: .6 }); for (let i = 0; i < 7; i++) { const e2 = .75 + az() * .5, ang = i / 7 * 6.28 + k * .7, t = grupo(0, .26, 0, g); t.rotation.y = ang; const al = .1 + k * .2; const tallo = cil(.006, .008, al + .06, mm, 0, al / 2, .02, t, 8); tallo.castShadow = false; const f = malla(h, mm, 0, al, .02, t); f.scale.setScalar(e2); f.rotation.x = .55 - k * .22; f.rotation.order = "YXZ"; f.scale.z = -e2; } }); contacto(.7, .7, 0, 0, g); return g;
  }
  planta(-2.3, .5, 1.3); planta(2.32, .45, .95);
  [[2.2, 1.65, 1]].forEach(([x, y, k]) => { caja(.46, .6, .025, mNogal, x, y, .015); malla(new T.PlaneGeometry(.4, .54), M(0xffffff, { map: cuadroTex(k) }), x, y, .03, esc, false); });

  /* Sofá: el origen del grupo son los ojos de quien se sienta */
  const sofa = grupo(0, 0, 3); (() => {
    caja(2.1, .2, .88, mSofa, 0, .24, .02, sofa, .05); caja(2.1, .52, .2, mSofa, 0, .53, .42, sofa, .08); [-1.02, 1.02].forEach(x => caja(.2, .42, .94, mSofa, x, .37, 0, sofa, .08));
    [-.61, 0, .61].forEach(x => { caja(.6, .17, .68, mCojin, x, .41, -.09, sofa, .06); const r = caja(.59, .44, .18, mCojin, x, .66, .27, sofa, .08); r.rotation.x = -.16; }); [[-.72, mNar, .35], [.74, mCrema, -.3], [.5, mNar, .12]].forEach(([x, m, a], i) => { const p = caja(.38, .37, .13, m, x, .66, .09 - (i == 2 ? .06 : 0), sofa, .06); p.rotation.set(-.3, a, a * .4); });
    [-.92, .92].forEach(x => [-.34, .38].forEach(z => cil(.02, .013, .15, mNogal, x, .075, z, sofa, 16))); contacto(2.8, 1.5, 0, .04, sofa, .65);
  })();
  const mesa = grupo(0, 0, 1.6); cil(.42, .42, .035, mNogal, 0, .36, 0, mesa, 56); cil(.4, .4, .012, mNegro, 0, .335, 0, mesa, 56); [0, 1, 2].forEach(i => { const a = i * 2.094; const p = cil(.013, .013, .34, mMetal, Math.cos(a) * .28, .17, Math.sin(a) * .28, mesa, 12); p.rotation.set(Math.sin(a) * .15, 0, -Math.cos(a) * .15); }); cil(.04, .032, .09, M(0xf5f1e8, { roughness: .35 }), .16, .423, .08, mesa, 28); caja(.2, .022, .14, M(0x17386b), -.12, .389, -.04, mesa, .004).rotation.y = .4; contacto(1.1, 1.1, 0, 0, mesa);
  const sillon = grupo(-1.72, 0, 2.2); caja(.8, .2, .76, mNar, 0, .28, 0, sillon, .07); caja(.8, .56, .18, mNar, 0, .56, .34, sillon, .08); [-.36, .36].forEach(x => caja(.14, .4, .76, mNar, x, .42, 0, sillon, .06)); caja(.58, .15, .6, mCrema, 0, .43, -.05, sillon, .06); [-.3, .3].forEach(x => [-.28, .28].forEach(z => cil(.018, .011, .18, mNogal, x, .09, z, sillon, 16))); contacto(1.2, 1.15, 0, 0, sillon, .6);
  const lampara = grupo(-1.4, 0, 4); cil(.15, .16, .025, mMetal, 0, .013, 0, lampara, 40); cil(.011, .011, 1.42, mMetal, 0, .72, 0, lampara, 12); const mPant = M(0xf5ead6, { emissive: 0xffb866, emissiveIntensity: 0, side: T.DoubleSide, roughness: 1 }); malla(new T.CylinderGeometry(.15, .21, .28, 44, 1, true), mPant, 0, 1.52, 0, lampara, false); contacto(.55, .55, 0, 0, lampara);

  /* ---------- Tele ---------- */
  const rt = new T.WebGLRenderTarget(896, 504, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthBuffer: false });
  const escC = new T.Scene(), camC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), mCont = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, que: { value: 0 } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: CONTENIDO, depthTest: false }); escC.add(new T.Mesh(new T.PlaneGeometry(2, 2), mCont));
  const U = {}; for (const k of "gan negro halo lado sat mate refl amb uL uF uLamp".split(" ")) U[k] = { value: 0 };
  Object.assign(U, { img: { value: rt.texture }, ojo: { value: cam.position }, lamp: { value: new T.Vector3() }, vL: { value: new T.Vector4(vL.c, vL.y, vL.w, vL.h) }, vF: { value: new T.Vector4(0, vF.y, vF.w, vF.h) }, zF: { value: L }, xL: { value: -X } });
  const tele = grupo(0, 0, ZTV), pantalla = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: PANTALLA, toneMapped: false }));
  const cuerpo = new T.Group(); tele.add(cuerpo); pantalla.position.z = .0215; tele.add(pantalla);
  const contorno = new T.Group(); tele.add(contorno); const mCon = new T.MeshBasicMaterial({ color: NARANJA, toneMapped: false });
  const vaciar = g => { while (g.children.length) { const h = g.children[0]; h.geometry.dispose(); g.remove(h); } };

  /* ---------- Guías en el piso ---------- */
  const mGuia = new T.MeshBasicMaterial({ color: NARANJA, toneMapped: false, transparent: true, opacity: .95 }), mCono = new T.MeshBasicMaterial({ color: NARANJA, transparent: true, opacity: .24, depthWrite: false, side: T.DoubleSide, toneMapped: false });
  const guia = grupo(), linea = new T.Mesh(new T.PlaneGeometry(1, 1), mGuia); linea.rotation.x = -Math.PI / 2; const cono = new T.Mesh(new T.BufferGeometry(), mCono); cono.geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(9), 3)); cono.frustumCulled = false; cono.renderOrder = 3; linea.renderOrder = 4; guia.add(linea, cono);

  /* ---------- Luces ---------- */
  const hemi = new T.HemisphereLight(0xeaf3ff, 0x8a6a4c, 1), sol = new T.DirectionalLight(0xfff0d8, 0), bomb = new T.PointLight(0xffb06a, 0, 9, 1.7), luzTv = new T.SpotLight(0x9fc3ff, 0, 9, 1.25, 1, 1.4);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .03; Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 18 }); sol.shadow.radius = 3; esc.add(hemi, sol, sol.target, bomb, luzTv, luzTv.target);

  /* ---------- Estado y animación ---------- */
  const control = new T.OrbitControls(cam, lienzo); Object.assign(control, { enableDamping: true, dampingFactor: .09, enableZoom: false, enablePan: false, minPolarAngle: .35, maxPolarAngle: 1.5, minAzimuthAngle: -.35, maxAzimuthAngle: 1.75, rotateSpeed: .7 }); lienzo.style.touchAction = "pan-y";
  const ac = { d: 3, s: 65, k: 0, ...LUCES.lampara }, me = { ...ac }; let E = null, modo = "sala", luz = "", zoom = 1, vuelo = null, vivo = true, visible = true, tC = 0, ultC = 0, sucio = 2, sucioC = true, sTele = 0, W = 1, A = 1, cuadro = 0, lento = 0, muerto = false;
  const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ponerTele(s) {
    if (Math.abs(s - sTele) < .05) return; sTele = s;
    const w = s * .87157 * .0254, h = w * 9 / 16, y = Math.max(.8 + h / 2, 1.12); tele.position.y = y; pantalla.scale.set(w, h, 1); vaciar(cuerpo);
    caja(w + .016, h + .016, .032, mNegro, 0, 0, .004, cuerpo, .006); caja(w * .6, h * .55, .05, mNegro, 0, -h * .1, -.035, cuerpo, .01);
    luzTv.position.set(0, y, ZTV + .1); luzTv.target.position.set(0, .4, 4.5);
  }
  function ponerContorno(s) { vaciar(contorno); if (!s) return; const w = s * .87157 * .0254, h = w * 9 / 16, b = .012, z = .045; [[w, b, 0, h / 2], [w, b, 0, -h / 2], [b, h, w / 2, 0], [b, h, -w / 2, 0]].forEach(([a, c, x, y]) => { const m = new T.Mesh(new T.PlaneGeometry(a + (c === b ? b : 0), c), mCon); m.position.set(x, y, z); contorno.add(m); }); }

  function largo(z) { corte.constant = z; zocIzq.scale.z = (z - .012) / L; zocIzq.position.z = z / 2; tapa.position.z = z - .006; atras.position.z = z; mF.position.z = z - .03; v2.position.z = z + .4; U.zF.value = z; losa.scale.z = z + .13; losa.position.z = z / 2; if (luz === "frente") { sol.position.set(1.4, 4.7, z + 5.6); sol.target.position.set(-.1, .5, z - 5.2); } }
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  function destino() {
    if (modo === "sofa" || modo === "lado") { const l = modo === "lado", o = l ? V3(-1.72, 1.1, ZTV + ac.d * .74) : V3(0, 1.1, ZTV + ac.d); return { p: o, t: V3(l ? -.1 : 0, tele.position.y - .06, ZTV), f: Math.min(74, Math.max(36, 2 * Math.atan(Math.tan(l ? .58 : .56) / Math.max(A, .9)) * 57.3)) }; }
    if (modo === "arriba") return { p: V3(0, (4 + corte.constant * 1.5) * Math.max(1, .9 / A) * zoom, corte.constant / 2 + .01), t: V3(0, 0, corte.constant / 2), f: 34 };
    const k = Math.max(1.06, 1.42 / A) * zoom; const z = corte.constant, e = .79 + z * .066, t = V3(-.3, .62, z * .45); return { p: V3(5.3, 4.1, 6.3).multiplyScalar(k * e).add(t), t, f: 32 };
  }
  function volar(ya) { const g = destino(); control.enabled = modo === "sala"; techo.visible = true; if (ya || !suave) { cam.position.copy(g.p); control.target.copy(g.t); cam.fov = g.f; cam.updateProjectionMatrix(); cam.lookAt(g.t); vuelo = null; } else vuelo = { t0: performance.now(), p: cam.position.clone(), t: control.target.clone(), f: cam.fov, g }; sucio = 2; }

  function poner(e) {
    const primera = !E; E = e; Object.assign(me, LUCES[e.luz], { d: e.d, s: e.s, k: e.lado ? 1 : 0 });
    if (luz !== e.luz) { luz = e.luz; const dia = luz === "clara" || luz === "frente"; mCielo.map = dia ? cieloDia : cieloNoche; if (luz !== "frente") { sol.position.set(-X - 5, 5.1, 4.6); sol.target.position.set(-.3, .1, 2.6); } R.shadowMap.needsUpdate = true; }
    mCont.uniforms.que.value = { cine: 0, series: 0, deportes: 1, juegos: 2, noticias: 3 }[e.que] ?? 0; sucioC = true;
    const p = e.panel; U.mate.value = p.refl >= 3.9 ? 1 : 0; U.refl.value = U.mate.value ? .13 + (5 - p.refl) * .05 : .62 - (p.refl - 1) * .11;
    U.negro.value = p.tipo === "oled" ? 0 : p.tipo === "led" ? .014 : .0012 + (4.4 - p.negro) * .0016; U.halo.value = p.tipo === "oled" || p.tipo === "led" ? 0 : .012 + (4.6 - p.negro) * .035; U.lado.value = (5 - p.lat) / 3; U.sat.value = { oled: 1.12, rgb: 1.2, mini: 1.08, led: .88 }[p.tipo]; U.brillo = p.brillo;
    ponerContorno(e.contorno); if (primera || !suave) { Object.assign(ac, me); aplicar(); volar(true); } sucio = 2; pedir();
  }
  function aplicar() {
    ponerTele(ac.s); largo(Math.max(4.6, Math.min(L, ac.d + 1.75))); sofa.position.z = ZTV + ac.d; lampara.position.z = ZTV + ac.d + .7; mesa.position.z = ZTV + ac.d * .52; mesa.visible = ac.d > 2.05; alf.position.z = Math.min(ZTV + ac.d - .45, 4.6); alf.visible = ac.d > 1.7;
    sillon.visible = ac.k > .02; sillon.scale.setScalar(Math.max(.01, ac.k)); sillon.position.z = Math.max(1.35, ZTV + ac.d * .74); sillon.rotation.y = Math.PI + Math.atan2(-1.72, -(sillon.position.z - ZTV)) + Math.PI;
    esc.environmentIntensity = ac.env; hemi.intensity = ac.hemi; sol.intensity = ac.sol; bomb.intensity = ac.lamp; mPant.emissiveIntensity = ac.lamp / 9; bomb.position.set(lampara.position.x, 1.5, lampara.position.z); U.lamp.value.copy(bomb.position); luzTv.intensity = ac.tele * (.6 + ac.s / 130) * 2.2;
    U.uL.value = ac.uL; U.uF.value = ac.uF; U.uLamp.value = ac.lamp / 15; U.amb.value = ac.amb * (U.mate.value ? 1.15 : .9); const b = U.brillo || 3, dia = ac.gan < .8; U.gan.value = dia ? .3 + b * .17 : .82 + b * .06;
    const w = ac.s * .87157 * .0254, z = ZTV + ac.d - .05, yt = tele.position.y - w * 9 / 32; const lar = Math.max(.1, ac.d - .82); linea.scale.set(.03, lar, 1); linea.position.set(0, .024, ZTV + .32 + lar / 2); const a = cono.geometry.attributes.position; a.setXYZ(0, 0, 1.08, z); a.setXYZ(1, -w / 2, yt, ZTV + .05); a.setXYZ(2, w / 2, yt, ZTV + .05); a.needsUpdate = true; R.shadowMap.needsUpdate = true;
  }

  /* ---------- Etiquetas que siguen a los objetos ---------- */
  const pv = V3(0, 0, 0);
  function etiquetas() {
    const w = ac.s * .87157 * .0254, pos = { tele: [0, tele.position.y + w * 9 / 32 + .14, ZTV], sofa: [0, 1.08, ZTV + ac.d + .1], ventana: luz === "frente" ? [0, vF.y + vF.h + .15, L] : [-X, vL.y + vL.h + .12, vL.c], uso: [.86, .92, .5] };
    if (.86 < w / 2 + .1) pos.uso = [Math.min(1.45, w / 2 + .22), .62, .5]; const den = modo === "sofa" || modo === "lado";
    for (const k in pos) { const b = op.etiquetas[k]; if (!b) continue; pv.set(...pos[k]).project(cam); const x = (pv.x + 1) / 2 * W, y = (1 - pv.y) / 2 * W / A, m = b.offsetWidth / 2 + 6; const ver = pv.z < 1 && x > 0 && x < W && y > 8 && y < W / A && !(den && k !== "uso" && k !== "tele"); b.style.visibility = ver ? "visible" : "hidden"; b.style.transform = `translate(-50%,-50%) translate(${Math.max(m, Math.min(W - m, x)).toFixed(1)}px,${Math.max(22, Math.min(W / A - 62, y)).toFixed(1)}px)`; }
  }

  /* ---------- Bucle: dibuja solo cuando hace falta ---------- */
  function pedir() { if (!cuadro && visible && !muerto) cuadro = requestAnimationFrame(paso); }
  let tPrev = 0;
  function paso(t) {
    cuadro = 0; const dt = Math.min(.05, (t - tPrev) / 1000 || .016); tPrev = t; let mueve = false;
    for (const k in me) if (Math.abs(ac[k] - me[k]) > Math.abs(me[k]) * .002 + .0004) { ac[k] += (me[k] - ac[k]) * Math.min(1, dt * 7); mueve = true; } else ac[k] = me[k];
    if (mueve || sucio) { aplicar(); if (!vuelo && modo !== "sala" && modo !== "arriba") volar(true); }
    if (vuelo) { const k = Math.min(1, (t - vuelo.t0) / 900), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; vuelo.g = destino(); cam.position.lerpVectors(vuelo.p, vuelo.g.p, e); control.target.lerpVectors(vuelo.t, vuelo.g.t, e); cam.fov = vuelo.f + (vuelo.g.f - vuelo.f) * e; cam.updateProjectionMatrix(); cam.lookAt(control.target); if (k >= 1) vuelo = null; mueve = true; }
    else if (modo === "sala" && control.update()) mueve = true;
    guia.visible = modo === "sala" || modo === "arriba"; mF.visible = v2.visible = !guia.visible || (luz === "frente" && modo === "sala"); der.visible = atras.visible = v1.visible = modo !== "arriba"; 
    const toca = vivo && t - ultC > 45; if (toca) { tC += Math.min(.1, (t - ultC) / 1000); ultC = t; }
    if (toca || sucioC) { mCont.uniforms.t.value = tC; R.setRenderTarget(rt); R.render(escC, camC); R.setRenderTarget(null); sucioC = false; sucio = Math.max(sucio, 1); }
    if (mueve || sucio) { R.render(esc, cam); etiquetas(); if (sucio) sucio--; if (dt > .042 && mueve) { if (++lento > 14 && razon > 1) { razon = Math.max(1, razon - .5); R.setPixelRatio(razon); medir(); lento = 0; } } else if (lento) lento -= .5; }
    if (mueve || sucio || vivo) pedir();
  }
  function medir() { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; W = w; A = w / h; R.setSize(w, h, false); cam.aspect = A; cam.updateProjectionMatrix(); if (E) volar(true); sucio = 2; pedir(); }
  const ro = new ResizeObserver(medir); ro.observe(cont);
  const io = new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting && !document.hidden; ultC = performance.now(); pedir(); }); io.observe(cont);
  const alVer = () => { visible = !document.hidden && cont.getBoundingClientRect().bottom > 0; ultC = performance.now(); pedir(); }; document.addEventListener("visibilitychange", alVer);
  control.addEventListener("change", () => { sucio = Math.max(sucio, 1); pedir(); });
  lienzo.addEventListener("webglcontextlost", e => { e.preventDefault(); muerto = true; op.alCaer(); });

  /* ---------- Tocar objetos y arrastrar el sofá ---------- */
  const rayo = new T.Raycaster(), pt = new T.Vector2(), planoS = new T.Plane(new T.Vector3(0, 1, 0), -.4), pp = V3(0, 0, 0); let baja = null;
  const zonas = [[tele, "tele"], [sofa, "sofa"], [sillon, "sofa"], [consola, "uso"], [mando, "uso"], [mL, "ventana"], [v1, "ventana"], [c1, "ventana"], [c2, "ventana"], [mF, "ventana"], [v2, "ventana"], [lampara, "ventana"]];
  function apunta(e) { const r = lienzo.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rayo.setFromCamera(pt, cam); }
  function toca(e) { apunta(e); const v = zonas.filter(([o]) => o.visible); for (const h of rayo.intersectObjects(v.map(z => z[0]), true)) { let o = h.object; while (o) { const z = v.find(q => q[0] === o); if (z) return z[1]; o = o.parent; } } return null; }
  lienzo.addEventListener("pointerdown", e => { const z = toca(e); baja = { x: e.clientX, y: e.clientY, z, mueve: false, id: e.pointerId }; if (z === "sofa" && (modo === "sala" || modo === "arriba")) { rayo.ray.intersectPlane(planoS, pp); baja.dz = pp.z - ZTV - ac.d; baja.arrastra = true; control.enabled = false; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} } }, true);
  lienzo.addEventListener("touchstart", e => { if (e.touches.length === 1 && (modo === "sala" || modo === "arriba") && toca(e.touches[0]) === "sofa") e.preventDefault(); }, { passive: false });
  lienzo.addEventListener("pointermove", e => {
    if (!baja) { if (e.pointerType === "mouse") { const z = toca(e); lienzo.style.cursor = z === "sofa" && modo !== "sofa" && modo !== "lado" ? "ns-resize" : z ? "pointer" : modo === "sala" ? "grab" : "default"; } return; }
    if (Math.hypot(e.clientX - baja.x, e.clientY - baja.y) > 6) baja.mueve = true;
    if (baja.arrastra && baja.mueve) { apunta(e); if (rayo.ray.intersectPlane(planoS, pp)) { const d = Math.max(1.2, Math.min(5, pp.z - ZTV - baja.dz)); ac.d = me.d = Math.round(d * 10) / 10; op.alArrastrar(me.d); sucio = 2; pedir(); } }
  });
  const sube = e => { if (!baja) return; const b = baja; baja = null; control.enabled = modo === "sala"; if (e.type === "pointerup" && !b.mueve && b.z) op.alTocar(b.z); };
  lienzo.addEventListener("pointerup", sube); lienzo.addEventListener("pointercancel", sube);

  medir();
  return {
    poner, vista(m) { modo = m; zoom = 1; volar(); pedir(); }, acercar(k) { zoom = Math.max(.6, Math.min(1.35, zoom * k)); if (modo === "sala") { const v = cam.position.clone().sub(control.target), g = destino(); v.setLength(g.p.distanceTo(g.t)); cam.position.copy(control.target).add(v); sucio = 2; pedir(); } else volar(); },
    animar(v) { vivo = v; ultC = performance.now(); pedir(); }, foto() { R.render(esc, cam); return lienzo.toDataURL("image/png"); },
    fin() { muerto = true; cancelAnimationFrame(cuadro); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", alVer); control.dispose(); R.dispose(); lienzo.remove(); }
  };
}
