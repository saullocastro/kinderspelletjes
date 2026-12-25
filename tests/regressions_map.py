"""Checks for the maps of Hoofdsteden (src/kaart.js, src/kaarten.js): every place is on the right map, a tap is read well,
the map fits on every screen and does not give the answer away.

Usage: python3 tests/regressions_map.py
"""
import json
import multiprocessing
import pathlib
import sys
import time

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / 'release/Wiebelwoud.html').as_uri()
TALEN = ('nl-NL', 'en-US', 'en-GB', 'pt-BR')
SCREENS = ((1180, 800), (800, 1180), (390, 760), (740, 360), (568, 320), (320, 568))
JS = r"""()=>{
  window.Q=s=>[...document.querySelectorAll(s)];
  // All items of a level: [item, code on the map, key of the dot, is it a town]
  window.ITEMS=d=>{if(d)return landen()[d].map(p=>{const c=landC(d,p);return [c,c,c,0]});const V=vaardig('placesnl'),pre=V.slice(-2);
    if(isNl())return PROVC.concat(PROV2).map(c=>[c,c.slice(3),LANDN[c][1],0]).concat(PLAATS.map(p=>['nl:'+p[0],PROVC.concat(PROV2).find(c=>LANDN[c][0]===p[1]).slice(3),p[0],1]));
    const R=inh('regio');return LEER[V].hoofd.map(c=>[c,c.slice(3),R.r[c.slice(3)][1],0]).concat(R.plaats.map(p=>[pre+':'+p[0],p[1],p[0],1]))};
  // A game with these questions. The next question comes when the test says so
  window.SPEEL=(d,go,extra)=>{S.lvl=3;S.dif[3]=d;S.gd['Hoofdsteden|3']=d;const g=GAMES[3].concat(MEER[3]).find(g=>g.name==='Hoofdsteden');open(Object.assign({},g,{go:api=>{api.d=d;api.later=f=>{window.DOOR=f};Object.assign(api,extra);return (go||steden)(api)}}),d)};
  window.TIK=(x,y)=>{const e=document.elementFromPoint(x,y);if(!e||!e.closest('.kaart'))return false;e.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y,bubbles:true}));return true};
  KWACHT=0;window.PUNT=(k,c)=>k.kk.venster.p(kaartLees(k.m.kaart.k).mid[c])&&k.kk.punt(c);      // nothing on the other side of the earth
  // What is wrong with the look of this question: [text] per fault
  window.NET=()=>{const f=[],st=document.querySelector('.stage').getBoundingClientRect(),box=e=>e.getBoundingClientRect(),over=(a,b,m)=>a.left<b.right-m&&b.left<a.right-m&&a.top<b.bottom-m&&b.top<a.bottom-m;
    const svg=document.querySelector('.kaart svg'),els=[['question',document.querySelector('.vraag')],['dots',document.querySelector('.prog')],['map',svg]].concat(Q('.ans').map((e,i)=>['answer '+i,e]));if(!svg)return ['no map'];
    els.forEach(([n,e],i)=>{const r=box(e);if(r.left<st.left-1||r.right>st.right+1||r.top<st.top-1||r.bottom>st.bottom+1)f.push(n+' outside the screen');if(e.scrollWidth>e.clientWidth+1&&e!==svg)f.push(n+' too wide');els.slice(i+1).forEach(([m,g])=>{if(over(r,box(g),1))f.push(n+' over '+m)});if(/^answer/.test(n)&&(r.height<43.9||r.width<44))f.push(n+' too small '+r.height)});
    const m=box(svg);if(m.width<200||m.height<150)f.push('map too small '+Math.round(m.width)+'x'+Math.round(m.height));if(!svg.getAttribute('aria-label')||svg.getAttribute('role')!=='img')f.push('no label');
    const t=Q('.kaart .kbord rect,.kaart .kdeel').map(box);t.forEach((a,i)=>{if(a.left<m.left||a.right>m.right||a.top<m.top||a.bottom>m.bottom)f.push('name outside the map');t.slice(i+1).forEach(b=>{if(over(a,b,1))f.push('names over each other')})});Q('.kaart text').forEach(e=>{if(parseFloat(e.getAttribute('font-size'))<15)f.push('small letters')});return f};
}"""


def start(browser, w=1180, h=800, taal='nl-NL', donker=False):
    page = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL', color_scheme='dark' if donker else 'light').new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.add_init_script(f"localStorage.getItem('wiebelwoud1')||localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps({'snd': False, 'muz': False}))})")
    page.goto(URL)
    page.evaluate(JS)
    page.evaluate('t=>taalKies(t)', taal)
    page.evaluate('()=>document.fonts.ready.then(()=>1)')
    return page


# Shapes, dots, taps, evidence
def shapes(browser, check):
    page = start(browser)
    for taal in TALEN:
        page.evaluate('t=>taalKies(t)', taal)
        r = page.evaluate("""()=>{const f=[];let n=0;[0,1,2].forEach(d=>{const K1=kaartVan(d),L=kaartLees(K1.k);ITEMS(d).forEach(([it,c,s])=>{n++;const v=L.vorm[L.nr[c]];if(!v||!v.length||L.nr[c]>=L.codes.length)return f.push(it+' has no shape');
            const h=K1.heet(c);if(!h||!h[0])f.push(it+' has no name');if(!s)return;const p=L.stad[s];if(!p)return f.push(it+' has no dot');if(!kaartIn(v,p[0],p[1])&&kaartVer(v,p[0],p[1])>.01)f.push(it+' lies outside its shape')});
            L.codes.forEach(c=>{if(K1.heet(c)&&!kaartIn(L.vorm[L.nr[c]],L.mid[c][0],L.mid[c][1]))f.push(c+' has its middle outside')})});return [n,f]}""")
        check(f'{taal}: every place has a shape on the right map, with the dot inside', r[0] >= 100 and not r[1], r)
    r = page.evaluate("['nl-NL','en-US','en-GB','pt-BR'].map(t=>{taalKies(t);return [0,1,2].map(d=>kaartVan(d).k).join(' ')})")
    check('the right map with every level', r == ['nl eu w', 'us eu w', 'gb eu w', 'br eu w'], r)
    r = page.evaluate("()=>{const g=c=>kaartLees('w').codes.concat(kaartLees('eu').codes).indexOf(c)<0;return [kaartVan(2).heet('eh'),kaartVan(1).heet('xk'),g('-')]}")
    check('no name for Western Sahara and Kosovo', not r[0] and not r[1] and r[2], r)
    # EU: from longitude and latitude to the grid of the map, as in tools/make_kaarten.py
    r = page.evaluate("""()=>{const eu=(x,y)=>{const r=Math.PI/180,d=(x-12)*r,s=Math.sin(y*r),c=Math.cos(y*r),a=Math.sin(52*r),b=Math.cos(52*r),k=KM*Math.sqrt(2/(1+a*s+b*c*Math.cos(d)));return [(k*c*Math.sin(d)+1900)/1.6,(-k*(b*s-a*c*Math.cos(d))+2300)/1.6]},KM=6371;
        window.IN=(k,x,y)=>{const L=kaartLees(k),q=k==='w'?[x*40,y*40]:eu(x,y);return L.vorm.map((v,i)=>kaartIn(v,q[0],q[1])?i:-1).filter(i=>i>=0)};const op=(k,x,y)=>{const l=IN(k,x,y);return l.length?l[0]:-1};
        return ['w','eu'].map(k=>[[34.2,45.3,31,49],[-13,25,-9.5,26],[33.6,35.3,33,34.9]].map(p=>[op(k,p[0],p[1]),op(k,p[2],p[3])]).concat([[op(k,-13,25),op(k,-6,32)],[op(k,21,42.6),op(k,21,44)]]))}""")
    twee = lambda q: q[0] == q[1] >= 0
    check('Crimea is Ukraine, Cyprus is one island, Western Sahara and Kosovo are areas of their own', twee(r[0][0]) and twee(r[1][0]) and twee(r[0][1]) and twee(r[0][2]) and twee(r[1][2]) and r[0][3][0] != r[0][3][1] and all(k[4][0] >= 0 and k[4][0] != k[4][1] for k in r), r)

    r = page.evaluate("()=>{const f=[],P=[[6.1,49.75],[9.55,47.15],[1.55,42.55],[20.9,42.6],[35.75,33],[45.4,39.2],[35.25,32],[47.7,29.3]],Q2=[[28.3,-29.5],[27.7,-30.35],[33.65,21.9],[28.4,9.7],[-73.3,-49.5],[-56,-31],[31.5,-26.5],[121,23.8]];P.forEach(p=>['eu','w'].forEach(k=>{if(IN(k,...p).length!==1)f.push([k,p,IN(k,...p)])}));Q2.forEach(p=>{if(IN('w',...p).length!==1)f.push(['w',p,IN('w',...p)])});return f}")
    check('small land between other land is not a hole, and no two shapes lie on top of each other', r == [], r)

    r = page.evaluate("()=>{const een=(k,x,y)=>{const l=IN(k,x,y);return l.length===1?l[0]:-1};return ['eu','w'].map(k=>[[34.35,31.4],[34.5,31.53],[35.25,32],[34.9,31.3],[33.8,31]].map(p=>een(k,...p))).concat([kaartLees('w').codes.length,kaartLees('eu').codes.length])}")
    check('Gaza is land, one area with the West Bank, and not Israel or Egypt', all(g[0] >= n and g[0] == g[1] == g[2] and len(set(g[2:])) == 3 and -1 not in g for g, n in ((r[0], r[3]), (r[1], r[2]))), r)
    r = page.evaluate("""()=>{taalKies('nl-NL');const W=kaartLees('w'),T=IN('w',-57.5,2.6),M=IN('w',-54.3,2.36),ander=[[-56,4],[-59,5],[-53,4],[-60,0]].map(p=>IN('w',...p)[0]);
        const BR=(x,y)=>{const r=Math.PI/180,d=(x+54)*r,s=Math.sin(y*r),c=Math.cos(y*r),a=Math.sin(-14.5*r),b=Math.cos(-14.5*r),k=6371*Math.sqrt(2/(1+a*s+b*c*Math.cos(d))),q=[(k*c*Math.sin(d)+2300)/2.2,(-k*(b*s-a*c*Math.cos(d))+2250)/2.2];return kaartLees('br').vorm.map((v,i)=>kaartIn(v,q[0],q[1])?i:-1).filter(i=>i>=0)};
        const b=[BR(-57.5,2.6),BR(-54.3,2.36)].concat([[-56,4],[-59,5],[-53,4]].map(p=>BR(...p))),f=[];
        // Look for Suriname: a tap in the middle of an area is not wrong and not right; when Peru is asked it is a mistake as everywhere else
        ['sr','pe'].forEach(c=>[[-57.5,2.6],[-54.3,2.36]].forEach(p=>{SPEEL(2,api=>kies(api,2,()=>kaartVraag(2,c)));const k=document.querySelector('.stage').kaart,r=document.querySelector('.kaart svg').getBoundingClientRect(),q=k.kk.venster.p([p[0]*40,p[1]*40]);
          f.push(k.kk.lees(q[0],q[1]));if(c==='pe')return;if(!TIK(r.left+q[0],r.top+q[1]))f.push('no tap');const n=document.querySelectorAll('.kvlak').length;f.push(c+n);const g=k.doel();TIK(g[0],g[1]);f.push(document.querySelectorAll('.kvlak.goed').length)}));
        return [T.length===1&&M.length===1&&T[0]>=W.codes.length&&M[0]>=W.codes.length&&new Set(ander.concat(T,M)).size===6,b.every(l=>l.length===1)&&new Set([].concat(...b)).size===5&&b.every(l=>l[0]>=kaartLees('br').codes.length),f]}""")
    check('the two areas that Suriname claims belong to nobody, and a tap there is not a mistake for Suriname', r[:2] == [True, True] and r[2] == ['?', 'sr0', 1, '?', 'sr0', 1, '-', '-'], r)

    r = page.evaluate("()=>['ma','sn'].map(c=>{SPEEL(2,api=>kies(api,2,()=>kaartVraag(2,c)));const k=document.querySelector('.stage').kaart.kk,q=k.venster.p([-13*40,25*40]);return k.lees(q[0],q[1])})")
    check('a tap on Western Sahara is not a mistake when a child looks for Morocco', r == ['?', '-'], r)
    # A whole round without touching the screen: arrows and Enter, also after a mistake. A tap right after the last answer does not count
    page.evaluate("()=>{taalKies('nl');S.lvl=3;home();TOETS=true;const G=GAMES[3].concat(MEER[3]).find(g=>g.name==='Hoofdsteden');zetMoeite(G,3,1);open(G)}")
    kaarten, ok = 0, True
    for _ in range(12):
        page.wait_for_timeout(500)
        q = page.evaluate("(k=>document.querySelector('.win')?null:!!k.zoek)(document.querySelector('.stage').kaart)")
        if q is None:
            break
        if not q:
            page.locator('.ans[data-goed]').focus()
            page.keyboard.press('Enter')
            page.wait_for_timeout(1500)
            continue
        kaarten += 1
        ok = ok and page.evaluate("document.activeElement.className.includes('kaart')&&!!document.querySelector('.kviz')&&/pijltjes/.test(document.querySelector('.kzin').textContent)")
        if kaarten > 1:                          # the second and third: move to the place itself
            x, y = page.evaluate("()=>{const k=document.querySelector('.stage').kaart,r=document.querySelector('.kaart svg').getBoundingClientRect(),d=k.doel();return [d[0]-r.left-r.width/2,d[1]-r.top-r.height/2]}")
            for n, plus, minus in ((x, 'ArrowRight', 'ArrowLeft'), (y, 'ArrowDown', 'ArrowUp')):
                for _ in range(round(abs(n) / 10)):
                    page.keyboard.press(plus if n > 0 else minus)
            page.keyboard.press('Enter')
        else:                                    # the first: a corner of the map, sea or a wrong country, until the place is shown
            for _ in range(60):
                page.keyboard.press('ArrowRight')
                page.keyboard.press('ArrowDown')
                page.keyboard.press('Enter')
                if page.evaluate("document.querySelector('.stage').kaart.kk.e.querySelector('.kijk')!==null||!!document.querySelector('.kvlak')"):
                    break
            page.keyboard.press('Enter')
        page.wait_for_timeout(1700)
    check('a round can be finished with the keyboard', ok and kaarten == 3 and page.locator('.win').count() == 1, (ok, kaarten, page.locator('.win').count()))
    page.evaluate("()=>{TOETS=false;KWACHT=400;window.F=[];const v=document.createElement('div');v.style.cssText='width:600px;height:400px';document.body.append(v);const k=kaart(v,kaartVraag(1,'it').kaart);k.op(x=>F.push(x));window.TK=()=>{const p=k.punt('it');k.e.dispatchEvent(new MouseEvent('click',{clientX:p[0],clientY:p[1]}))};TK();window.VK=v}")
    r = [page.evaluate('F.length')]
    page.wait_for_timeout(450)
    page.evaluate('TK()')
    r += page.evaluate('F')
    page.evaluate('()=>{VK.remove();KWACHT=0}')
    check('a tap in the first moment of a new map does not count', r == [0, 'it'], r)

    # The name above a part of the world is that of the continent of the country. The middle of the country decides, roughly
    r = page.evaluate("""()=>{const L=kaartLees('w'),uit=new Set(),D={ca:'na',us:'na',cu:'ma',ht:'ma',jm:'ma',tr:'mo',ir:'mo',iq:'mo',sa:'mo',jo:'mo',lb:'mo'};let n=0;
      const deel=c=>{const [x,y]=L.mid[c].map(v=>v/40);return D[c]||(x<-30?'sa':x>110&&y<-9?'oc':x<52?'af':'as')};
      [[290,210],[330,190],[350,330],[374,300],[700,420],[1000,640]].forEach(([W,H])=>[0,1].forEach(t=>L.codes.forEach(c=>{const v=kaartKies('w',c,W,H,t?36:30,t).B.v,d=KWERELD[v][4]||v;n++;if(d!=='w'&&d!==deel(c)&&!(c==='eg'&&d==='mo'))uit.add(c+' '+d)})));return [n,[...uit]]}""")
    check('a country is never on a map with the name of another continent', r[0] == 576 and r[1] == [], r)

    # Every place that is asked by tapping: the middle of every other place on that map is read as that place, and there is room around small ones
    for taal in TALEN:
        page.evaluate('t=>taalKies(t)', taal)
        for w, h in ((1180, 640), (300, 230)):
            r = page.evaluate("""([W,H,D])=>{const f=[],niet=[];let n=0,klein=1e9,wie='';const vak=document.createElement('div');vak.style.cssText=`position:fixed;left:0;top:0;width:${W}px;height:${H}px;display:flex`;document.body.appendChild(vak);
                D.forEach(d=>{const K1=kaartVan(d),L=kaartLees(K1.k);[...new Set(ITEMS(d).map(i=>i[1]))].forEach(c=>{if(!kaartKan(d,c)){niet.push(c);return}vak.innerHTML='';const kk=kaart(vak,kaartVraag(d,c).kaart),B=kk.venster;n++;
                  L.codes.forEach(x=>{if(!K1.heet(x))return;const m=B.p(L.mid[x]);if(!m||m[0]<0||m[1]<0||m[0]>B.W||m[1]>B.H)return;const l=kk.lees(m[0],m[1]);if(l!==x)f.push(`${c}: middle of ${x} is read as ${l}`)});
                  const m=B.p(L.mid[c]);let a=0;for(let x=-60;x<=60;x+=4)for(let y=-60;y<=60;y+=4)if(kk.lees(m[0]+x,m[1]+y)===c)a+=16;if(a<klein){klein=a;wie=c}
                  let ziet=0;L.vorm.forEach(v=>{if([].concat(...B.ring(v)).filter(q=>q[0]>0&&q[1]>0&&q[0]<B.W&&q[1]<B.H).length>5)ziet++});if(ziet<4)f.push(c+': only '+ziet+' places in view')})});vak.remove();return [n,f,niet,Math.round(Math.sqrt(klein)),wie]}""", [w, h, [0, 1, 2] if taal == 'nl-NL' else [0]])
            check(f'{taal} {w}x{h}: a tap in the middle of a place is that place, and small ones have room', r[0] > (80 if taal == 'nl-NL' else 11) and not r[1] and r[3] >= 24, r)
    r = page.evaluate("()=>{taalKies('nl-NL');return kaartKan(1,'mt')}")
    check('Malta is never asked by tapping', r is False, r)

    # Evidence
    page.evaluate("taalKies('nl-NL')")
    r = page.evaluate("""()=>{const f=[];[0,1,2].forEach(d=>{delete S.leer;SPEEL(d);const st=document.querySelector('.stage'),soort=[],T=[];let n=0;while(st.kaart&&n++<12){const k=st.kaart,voor=JSON.stringify(S.leer||0);soort.push(k.zoek?'t':'v');
          if(k.zoek){const c=k.m.kaart.c,kk=k.kk,[x,y]=k.doel(),r=document.querySelector('.kaart svg').getBoundingClientRect();const L=kaartLees(k.m.kaart.k),a=L.codes.filter(q=>q!==c&&k.m.kaart.heet(q)).map(q=>PUNT(k,q)).find(p=>p&&p[0]>r.left+9&&p[1]>r.top+9&&p[0]<r.right-9&&p[1]<r.bottom-9);
            if(!TIK(a[0],a[1]))f.push('wrong tap does not land');if(!document.querySelector('.kvlak.kijk')||document.querySelector('.kzin').textContent.indexOf(k.m.kaart.naam)<0)f.push(c+' does not light up');const nu=kk.punt(c);TIK(nu[0],nu[1]);if(!document.querySelector('.kvlak.goed'))f.push(c+' right tap not read');if(JSON.stringify(S.leer||0)!==voor)f.push('a tap counts as evidence');if(T.indexOf(c)>=0)f.push('twice '+c);T.push(c)}
          else{document.querySelector('.ans[data-goed]').click();if(JSON.stringify(S.leer||0)===voor)f.push('an answer gives no evidence')}
          if(!window.DOOR){f.push('stuck');break}const g=DOOR;DOOR=null;g();if(document.querySelector('.win'))break}f.push(soort.join(''))});return f}""")
    check('ten questions, three of them on the map, and only the answers count as evidence', r == ['vvvtvvtvvt'] * 3, r)
    r = page.evaluate("""()=>['nl-NL','en-US','en-GB','pt-BR'].map(t=>{taalKies(t);return [0,1,2].map(d=>{const L=ITEMS(d).slice(-10).map(i=>i[0]),K=[];SPEEL(d,0,{proef:L,leerm:(it,ok)=>K.push(it+ok)});let n=0,z=0;const st=document.querySelector('.stage');while(n<10&&document.querySelector('.ans[data-goed]')){n++;if(st.kaart.zoek)z++;document.querySelector('.ans[data-goed]').click();const g=DOOR;DOOR=null;g()}return n===10&&!z&&K.join()===L.map(i=>i+'true').join()}).every(Boolean)})""")
    check('a diploma proof asks the same ten questions, without looking for places', r == [True] * 4, r)
    check('shapes: no errors', not page.errors, page.errors)


# The look of every question at one size and in one language; the map gives nothing away
LOOK = """d=>{const f=[],zeg=(it,l)=>l.forEach(x=>f.push(it+': '+x)),L=ITEMS(d),st=()=>document.querySelector('.stage');let n=0;
    for(let k=0;k<L.length;k+=1){const [it,c,,plek]=L[k];if(!plek&&d===0&&!kaartVan(0).heet(c)[1])continue;const om=[0].concat(d===2?[1]:[]);om.forEach(o=>{const oud=Math.random;Math.random=()=>o?.999:0;SPEEL(d,0,{proef:[it]});Math.random=oud;n++;
        const m=st().kaart.m,toon=!plek&&!o,tekst=()=>Q('.kaart text').map(e=>e.textContent).join('|')+'|'+document.querySelector('.kaart svg').getAttribute('aria-label');
        zeg(it,NET());if(!!Q('.kvlak').length!==toon)zeg(it,['coloured too early or not at all']);if(Q('.kstip').length||m.o.some(a=>a!==m.kaart.naam&&tekst().indexOf(a)>=0))zeg(it,['the map gives the answer away: '+tekst()]);if(!toon&&tekst().indexOf(m.kaart.naam)>=0)zeg(it,['named: '+tekst()]);if(!toon&&Q('.kdeel').length)zeg(it,['zoomed in']);
        document.querySelector('.ans[data-goed]').click();zeg(it+' after',NET());if(!Q('.kvlak.goed').length||!Q('.kstip').length)zeg(it,['not shown after the answer']);if(document.querySelector('.kaart svg').getAttribute('aria-label').toLowerCase().indexOf(m.kaart.naam.toLowerCase())<0)zeg(it,['not in the label'])})}
    [...new Set(L.map(i=>i[1]))].filter(c=>kaartKan(d,c)).forEach(c=>{SPEEL(d,api=>kies(api,2,()=>kaartVraag(d,c)));n++;const k=st().kaart,h=k.m.kaart.naam;zeg('tap '+c,NET());if(Q('.kvlak,.kring,.kstip').length||document.querySelector('.kaart svg').getAttribute('aria-label').indexOf(h+'.')>=0)zeg(c,['shown before the tap']);
        const r=document.querySelector('.kaart svg').getBoundingClientRect(),L2=kaartLees(k.m.kaart.k),a=L2.codes.filter(q=>q!==c&&k.m.kaart.heet(q)).map(q=>PUNT(k,q)).filter(p=>p&&p[0]>r.left+3&&p[1]>r.top+3&&p[0]<r.right-3&&p[1]<r.bottom-3);const w=a[n%a.length];if(w){TIK(w[0],w[1]);if(!Q('.kvlak.mis').length||!Q('.kvlak.kijk').length)zeg(c,['no help after a wrong tap']);zeg('wrong '+c,NET())}
        const q=k.kk.punt(c);if(!TIK(q[0],q[1]))zeg(c,['can not be tapped']);if(!Q('.kvlak.goed').length)zeg(c,['right tap not read']);zeg('found '+c,NET())});return [n,f]}"""


def look(browser, check):
    for i, (w, h) in enumerate(SCREENS):
        for j, taal in enumerate(TALEN):
            page = start(browser, w, h, taal, donker=(i + j) % 2 == 1)
            for d in (0, 1, 2) if j in (0, 3) else (0,):        # the world has the longest names in Dutch and Portuguese
                r = page.evaluate(LOOK, d)
                check(f'{w}x{h} {taal} level {d}: everything fits and nothing is given away', r[0] > 40 and not r[1], (r[0], len(r[1]), r[1][:12]))
            check(f'{w}x{h} {taal}: no errors', not page.errors, page.errors)
            page.context.close()


def run(part):
    bad, t0 = 0, time.time()

    def check(name, ok, info=''):
        nonlocal bad
        bad += not ok
        print('ok  ' if ok else 'FAIL', name, f'({time.time() - t0:.0f} s)' if ok else info, flush=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        (shapes if part == 0 else look)(browser, check)
        browser.close()
    return bad


if __name__ == '__main__':
    with multiprocessing.Pool(2) as pool:
        bad = sum(pool.map(run, (0, 1), chunksize=1))
    print('all good' if not bad else f'{bad} failed')
    sys.exit(bool(bad))
