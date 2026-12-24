"""Checks for the learning games of 3.15 (group B): Boskrant (spelling), Sommen for 8 to 11 years, and the words that
start with the same sound in Wat hoort bij elkaar?

Usage: python3 tests/regressions_spelling.py
"""
import json
import pathlib
import re
import sys
from fractions import Fraction as F

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / 'release/Wiebelwoud.html').as_uri()
bad = 0


def check(name, ok, info=''):
    global bad
    bad += not ok
    print('ok  ' if ok else 'FAIL', name, '' if ok else info, flush=True)


def reken(t):
    """The exact answer to a sum as it is written on the screen; amounts in euros, lengths in the unit asked for."""
    t = t.replace('€ ', '').replace('−', '-').replace('×', '*').replace(',', '.').strip()
    m = re.fullmatch(r'([\d.]+)% van (\d+)', t)
    if m:
        return F(m[1]) * F(m[2]) / 100
    m = re.fullmatch(r'([\d.]+) (m|km|kg|l)', t)
    if m:
        return F(m[1]) * {'m': 100}.get(m[2], 1000)
    m = re.fullmatch(r'([\d.]+) m \+ (\d+) cm', t)
    if m:
        return F(m[1]) * 100 + F(m[2])
    return eval(re.sub(r'[\d.]+', lambda k: f"F('{k[0]}')", t).replace(':', '/'))


with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1000, h=720, saved=None, stem=True, donker=False):
        page = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL', color_scheme='dark' if donker else 'light').new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.add_init_script(('window.ZEI=[];window.Android={zeg:t=>ZEI.push(t),stil:()=>{}};' if stem else 'try{delete window.speechSynthesis;Object.defineProperty(window,"speechSynthesis",{value:undefined})}catch(e){};') +
                             f"if(!localStorage.getItem('wiebelwoud1'))localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(dict({'snd': True, 'muz': False}, **(saved or {}))))})")
        page.goto(URL)
        # SP(name, function, age, level): opens a game, also when it is not on the page of that age
        page.evaluate("""()=>{let z=11;Math.random=()=>{z=z*16807%2147483647;return (z-1)/2147483646};window.Q=s=>[...document.querySelectorAll(s)];
            window.SP=(n,go,a,L)=>{S.lvl=a;home();const g=[].concat(...GAMES,...MEER).find(g=>g.name===n);open(Object.assign({color:'#4b4a9c',say:'',icon:''},g,{name:n,go,L:[L,L,L]}),0)};
            window.GOED=()=>{const b=Q('.bkh[data-goed]')[0]||Q('.bkd')[0];if(b)b.click()};window.FOUT=()=>Q('.bkh:not([data-goed]):not(.no)')[0].click();window.KR=()=>document.querySelector('.stage').krant()}""")
        return page

    page = start()
    # ---------- Boskrant: every sentence of every level ----------
    r = page.evaluate("""()=>{const uit=[];for(let L=0;L<6;L++)uit.push(krantVragen(L).map(v=>({id:v.id,zin:v.zin,o:v.o,goed:v.goed,soort:v.soort,tip:krantTip(v),regel:krantRegel(v),heel:v.begin+v.kop+v.goed+v.na+v.eind})));return uit}""")
    check('Boskrant: at least 60 words in every level', all(len(q) >= 60 for q in r), [len(q) for q in r])
    allv = [v for q in r for v in q]
    check('Boskrant: item names are unique per level, short and safe', all(len({v['id'] for v in q}) == len(q) for q in r) and all(len(v['id']) < 21 and not re.search(r'["\\<>&]', v['id']) for v in allv))
    check('Boskrant: the right block is always there, once, and the sentence is put together again', all(v['o'].count(v['goed']) == 1 and len(set(v['o'])) == len(v['o']) and v['heel'] == v['zin'] for v in allv), [v for v in allv if v['o'].count(v['goed']) != 1 or v['heel'] != v['zin']][:3])
    t = [x for v in allv for x in (v['tip'], v['regel'])]
    check('Boskrant: every word has a tip and a rule of whole, short sentences', all(re.fullmatch(r'[A-Z].{15,170}[.?]', x) and not re.search('undefined|null|NaN|  ', x) for x in t), [x for x in t if not re.fullmatch(r'[A-Z].{15,170}[.?]', x)][:3])
    d = {s: {v['regel'] for v in allv if v['soort'] == s} for s in ('dt', 'ol', 'fv', 'sz', 'tt', 'vt', 'vd', 's')}
    check('Boskrant: the rule names the word itself', all(re.search(re.escape(v['id'].split(':')[1].split(' ')[-1 if v['id'].startswith('tt:') and not v['id'].endswith(('jij', 'zus')) else 0]), v['regel'], re.I) for v in allv if v['soort'] not in ('ol', 'tt', 's')))
    check('Boskrant: the past tense only comes at the hardest level', all(not any(v['soort'] in ('vt', 'vd') for v in q) for q in r[:5]) and all(v['soort'] in ('vt', 'vd') for v in r[5]))
    check('Boskrant: verbs only for 10 and 11 years', all(not any(v['soort'] in ('tt', 'vt', 'vd') for v in q) for q in r[:3]))
    kof = {'t': 'te', 'k': 'te', 'f': 'te', 's': 'te', 'p': 'te'}
    check('Boskrant: some rules by hand', {v['id']: v['goed'] for v in allv if v['id'] in ('d-t:hond', 'lang-kort:bomen', 'tt:vind jij')} and all(v['goed'] in ('d', 't') for v in allv if v['soort'] == 'dt'))

    # Follow the tip like a child would: it has to end at the right block for every sentence that shows it
    r = page.evaluate(r"""()=>{const f=[],fout=(v,w)=>f.push(v.id+': '+w+' | '+krantTip(v));for(let L=0;L<6;L++)krantVragen(L).forEach(v=>{const t=krantTip(v),w=v.woord,g=v.goed;let a;
      if(v.soort==='eiij'){const e=w.match(/(heid|teit|lijk|erij)$/);if(!!e!==/laatste stukje/.test(t))fout(v,'suffix');if(e&&e[1].indexOf(g)<0)fout(v,e[1])}
      else if(v.soort==='dt'){a=v.a.match(/([dt])(en|e|er|eren|erig)$/);if(!/langer/.test(t)||!a||a[1]!==g)fout(v,v.a)}
      else if(v.soort==='ol'){const open=/^[aeiou]/.test(v.na)&&g.length===2,kort=g.length===3&&g[1]===g[2],lang=g.length===3&&g[0]===g[1]&&!/^[aeiou]/.test(v.na);if(open+kort+lang!==1||!/eindigt het stukje op die klinker/.test(t))fout(v,'piece')}
      else if(v.soort==='fv'||v.soort==='sz'){if(!(t.indexOf('Hoor je een '+v.soort[0]+' of een '+v.soort[1])>0)||(g!==v.soort[0]&&g!==v.soort[1]))fout(v,'sound')}
      else if(v.soort==='tt'){const st={ik:'',inv:'',hij:'t',jij:'t',zus:'t',vol:'t',stam:'t'}[v.b],i=v.a.replace(/en$/,''),vol=v.b==='stam';if(st===undefined||/al op een t/.test(t)!==vol||vol!==/t$/.test(i))fout(v,'stem');else if(!vol&&g!==(/d$/.test(i)?'d'+st:st))fout(v,'lopen');else if(vol&&g!=='t')fout(v,'extra t')}
      else if(v.soort==='s'){a=/-eau/.test(t)?'s':/[aiouy]$/.test(v.a)?'’s':'s';if(a!==g||/eau$/.test(v.a)!==/-eau/.test(t))fout(v,a)}
      else if(v.soort==='vt'){const s=v.a.replace(/en$/,''),d=/[td]$/.test(s);a=d?(/t$/.test(s)?'tte':'dde'):/(t|k|f|s|ch|p)$/.test(s)?'te':'de';if(a!==g||/De?indigt|Eindigt de stam/.test(t)!==d)fout(v,a)}
      else if(v.soort==='vd'){if(!v.a.endsWith(g+'e')||!/gisteren/.test(t))fout(v,v.a)}
      else if(v.soort!=='auou')fout(v,'no check for this kind')});return f}""")
    check('Boskrant: who follows the tip of Uil finds the right letters, in every sentence', not r, r[:5])

    # ---------- Boskrant: playing ----------
    page.evaluate("SP('Boskrant',boskrant,2,1)")
    page.wait_for_timeout(300)
    check('Boskrant: twelve words, four on a page, the first one chosen', page.evaluate("KR().rij.length===12&&Q('.bkm').length===4&&Q('.bkm.nu').length===1"))
    page.evaluate("Q('.bku')[0].click()")
    check('Boskrant: the owl gives a tip without the answer', page.evaluate("Q('.bkz')[0].textContent===krantTip(KR().nu.v)&&ZEI[ZEI.length-1]===krantTip(KR().nu.v)"))
    eerste = page.evaluate("KR().nu.v.id")
    page.evaluate('FOUT()')
    check('Boskrant: after a mistake the rule is shown and spoken', page.evaluate("Q('.bkz')[0].textContent===krantRegel(KR().nu.v)&&ZEI[ZEI.length-1]===krantRegel(KR().nu.v)&&Q('.bkh.no').length===1"))
    j = page.evaluate("KR().rij.findIndex((r,i)=>i&&r.mis)")
    check('Boskrant: the word returns a few questions later as a correction', 4 <= j <= 6 and page.evaluate(f"KR().rij[{j}].v.id") == eerste, j)
    page.evaluate('GOED()')
    page.wait_for_timeout(1300)
    page.evaluate("Q('.bkm:not(.af)')[2].click()")
    check('Boskrant: another article can be chosen first', page.evaluate("KR().l.indexOf(KR().nu)") == 3)
    for _ in range(80):
        if page.evaluate("Q('.win').length>0"):
            break
        page.evaluate('GOED()')
        page.wait_for_timeout(400)
    check('Boskrant: the newspaper can be finished; one mistake gives two stars', page.evaluate("Q('.win .st i:not(.nt)').length") == 2 and '11 woorden' in page.evaluate("Q('.win .slot')[0].textContent"))

    # All wrong: one page more, not six
    r = page.evaluate("""async()=>{S.lvl=2;const w=window.setTimeout.bind(window),D=Date.now.bind(Date),t0=D();Date.now=()=>t0+(D()-t0)*30;window.setTimeout=(f,m,...a)=>w(f,(m||0)/30,...a);open(alleSpellen(2).find(g=>g.name==='Boskrant'),0);const st=document.querySelector('.stage');let n=0;
      for(let i=0;i<4000&&!st.querySelector('.win');i++){const k=st.querySelector('.bkd');if(k)k.click();else{const f=[...st.querySelectorAll('.bkh')].find(b=>!b.dataset.goed&&!b.classList.contains('no')),g=st.querySelector('.bkh[data-goed]');if(g){const x=st.krant().nu;if(!x.geteld){x.geteld=1;n++}if(f)f.click();g.click()}}await new Promise(j=>w(j,8))}
      const uit=[n,st.krant().rij.length,!!st.querySelector('.win')];window.setTimeout=w;Date.now=D;return uit}""")
    check('Boskrant: who has everything wrong gets one page more', r == [16, 16, True], str(r))

    # The link with the learning system: one call per question, only for the first answer
    page.evaluate("window.MELD=[];window.leer=(a,v,i,g)=>MELD.push([v,i,g]);SP('Boskrant',boskrant,2,0)")
    ids = page.evaluate("[KR().nu.v.id]")
    page.evaluate("FOUT();GOED()")
    page.wait_for_timeout(1300)
    ids.append(page.evaluate("KR().nu.v.id"))
    page.evaluate("GOED()")
    check('Boskrant: reports the first answer of a word, once', page.evaluate('MELD') == [['spellnl', ids[0], False], ['spellnl', ids[1], True]], page.evaluate('MELD'))
    if page.evaluate("typeof LEER==='undefined'"):
        page.evaluate("window.LEER={spellnl:{}};window.leerKies=(v,l,n)=>l.slice(5,5+n);0")
        check('Boskrant: the learning system can choose the words', page.evaluate("krantKies(0,12).map(v=>v.id).join()===krantVragen(0).slice(5,17).map(v=>v.id).join()"))
        page.evaluate("delete window.LEER;delete window.leerKies")
    page.evaluate("delete window.leer")
    check('no errors', not page.errors, page.errors)

    # Without a voice, and with the longest rule: everything stays inside the screen
    for w, h in ((1180, 800), (390, 760), (740, 360)):
        q = start(w, h, stem=False)
        uit = q.evaluate("""()=>{const fout=[];for(let L=0;L<6;L++){SP('Boskrant',boskrant,2,L);const l=krantVragen(L).slice().sort((a,b)=>krantRegel(b).length-krantRegel(a).length),z=krantVragen(L).slice().sort((a,b)=>b.zin.length-a.zin.length).slice(0,12);
            const oud=krantKies;const st=document.querySelector('.stage').getBoundingClientRect();
            Q('.bkz')[0].textContent=krantRegel(l[0]);Q('.bkm').forEach((e,i)=>{e.querySelector('span').innerHTML=z[i].zin});
            Q('.bkz,.bkh,.bku,.bkm,.bkk').forEach(e=>{const r=e.getBoundingClientRect();if(r.left<st.left-1||r.right>st.right+1||r.top<st.top-1||r.bottom>st.bottom+1)fout.push([L,e.className,r.top,r.bottom,st.bottom])});
            const a=Q('.bkz')[0].getBoundingClientRect();Q('.bkh').forEach(b=>{const r=b.getBoundingClientRect();if(r.left<a.right-1&&r.right>a.left+1&&r.top<a.bottom-1&&r.bottom>a.top+1)fout.push([L,'regel over blok']);if(r.width<44||r.height<44)fout.push([L,'blok te klein'])});
            Q('.bkm').forEach(e=>{const s=e.querySelector('span');if(s.scrollHeight>e.clientHeight+2||s.getBoundingClientRect().right>e.getBoundingClientRect().right+1)fout.push([L,'zin past niet',s.textContent,s.scrollHeight,e.clientHeight])})}return fout}""")
        check(f'Boskrant: fits at {w}x{h}, also with the longest sentences and rule', not uit, uit[:4])
        check(f'Boskrant: no errors without a voice at {w}x{h}', not q.errors, q.errors)
        q.close()

    # ---------- Sommen for 8 to 11 years ----------
    r = page.evaluate("""()=>{const uit=[];Object.keys(RK).forEach(k=>{for(let i=0;i<60;i++){const m=rkVraag(k),e=document.createElement('div'),o=new Set([m.a]);let g=0;while(o.size<4){const v=g++<40?m.a+pick(m.off||[-3,-2,-1,1,2,3]):-999-g;if(v>=(m.min||0)||v<-900)o.add(v)}
        [...o].forEach(v=>{const b=document.createElement('button');b.className='ans';b.textContent=v;e.appendChild(b)});m.na(e);uit.push({k,t:m.html('?').replace(/<[^>]*>/g,''),say:m.say,o:[...e.children].map(b=>b.textContent),g:[...e.children].map(b=>b.dataset.goed||''),h:m.hulp[1],leer:m.leer})}});return uit}""")
    fout = []
    for v in r:
        som = re.split(r' [=≈] ', v['t'])[0]
        goed, x = reken(som), F(re.sub(r'[^\d,]', '', v['o'][0]).replace(',', '.'))
        if (abs(goed - x) * 100 > 14 * x) if '≈' in v['t'] else goed != x:
            fout.append((v['t'], v['o']))
    check(f'Sommen: the answers of {len(r)} sums are right', not fout, fout[:4])
    check('Sommen: four different answers, never below zero, the right one marked', all(len(set(v['o'])) == 4 and all(re.fullmatch(r'(€ )?\d+(,\d+)?( [a-z]+)?', a) for a in v['o']) and v['g'] == ['1', '', '', ''] for v in r), [v['o'] for v in r if len(set(v['o'])) < 4][:4])
    check('Sommen: every kind has help, spoken text and one item name', all(re.fullmatch(r'[€A-Z\d].*[.?]', v['h']) and v['say'].endswith('?') and v['leer'] == ['add', v['k']] and len(v['k']) < 21 and not re.search('undefined|NaN', v['h'] + v['say'] + v['t']) for v in r))
    gr = {L: [v for v in r if v['k'] in page.evaluate(f'RKMIX[{L}]')] for L in range(3, 9)}
    top = lambda v: max(F(x.replace(',', '.')) for x in re.findall(r'\d+(?:,\d+)?', v['t'] + ' ' + v['o'][0]))
    check('Sommen: Makkelijk for 8-9 stays within 100, Gewoon and Moeilijk within 1000', all(top(v) <= 100 for v in gr[3]) and all(top(v) <= 1000 for v in gr[4] + gr[5]), [v['t'] for v in gr[3] if top(v) > 100][:4])
    check('Sommen: every kind is used, eight sums a game', page.evaluate("Object.keys(RKMIX).every(L=>RKMIX[L].split(' ').length===8)&&Object.keys(RK).every(k=>Object.keys(RKMIX).some(L=>RKMIX[L].split(' ').indexOf(k)>=0))&&Object.keys(RKMIX).every(L=>RKMIX[L].split(' ').every(k=>RK[k]))"))
    for w, h in ((1180, 800), (390, 760), (740, 360)):
        q = start(w, h)
        uit = []
        for k in page.evaluate('Object.keys(RK)'):
            uit += q.evaluate("""k=>{RKMIX[9]=Array(8).fill(k).join(' ');SP('Sommen',sommen,3,9);Q('.ans:not([data-goed])')[0].click();const st=document.querySelector('.stage').getBoundingClientRect(),f=[];
                if(Q('.rk').length!==1)f.push([k,'geen hulp']);Q('.rk,.rk p,.rk svg,.ans,.sum').forEach(e=>{const r=e.getBoundingClientRect();if(r.left<st.left-2||r.right>st.right+2||r.top<st.top-1||r.bottom>st.bottom+1)f.push([k,e.className,Math.round(r.left),Math.round(r.right),Math.round(r.top),Math.round(r.bottom)])});
                Q('.ans').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)f.push([k,'antwoord te breed',e.textContent])});return f}""", k)
        check(f'Sommen: sum, help and answers fit at {w}x{h}', not uit, uit[:5])
        check(f'Sommen: no errors at {w}x{h}', not q.errors, q.errors)
        q.close()
    check('Hersenkrakers keeps its own sums', page.evaluate("[].concat(...GAMES,...MEER).filter(g=>g.name==='Hersenkrakers').every(g=>g.go===hersens)"))

    # ---------- Words that start with the same sound ----------
    r = page.evaluate("BEGINKLANK.map(g=>g.map(x=>x.split(' ')))")
    alle = [w for g in r for x in g for w in x]
    check('Same sound: every word has a picture and really starts with the letter of its group', all(len({w[0] for w in x}) == 1 and len(x) > 1 for g in r for x in g) and page.evaluate("l=>l.every(w=>PIC[w]||PIC2[w])", alle), page.evaluate("l=>l.filter(w=>!(PIC[w]||PIC2[w]))", alle))
    check('Same sound: no words that begin with two letters for one sound, or with two consonants', not [w for w in alle if re.match(r'sch|ch|th|[^aeiou][^aeiou]', w)], alle)
    soorten = set()
    for _ in range(12):
        page.evaluate("ZEI.length=0;SP('Wat hoort bij elkaar?',hoortbij,0,2)")
        page.wait_for_timeout(60)
        k = page.evaluate("Q('.gr').length")
        soorten.add(k > 0)
        if not k:
            check('Same sound: six pairs, and a tap says the word', page.evaluate("()=>{const l=Q('[data-i]');l[0].click();return l.length===12&&alleW(ZEI)}".replace('alleW(ZEI)', "BEGINKLANK.some(g=>g.some(x=>x.split(' ').indexOf(ZEI[ZEI.length-1])>=0))")))
            break
    for _ in range(12):
        page.evaluate("SP('Wat hoort bij elkaar?',hoortbij,0,2)")
        soorten.add(page.evaluate("Q('.gr').length>0"))
    check('Same sound: takes turns with picture and letter', len(soorten) == 2)
    page.evaluate("S.snd=false")
    check('Same sound: never with the sound off', all(page.evaluate("()=>{SP('Wat hoort bij elkaar?',hoortbij,0,2);return Q('.gr').length>0}") for _ in range(10)))
    check('no errors at the end', not page.errors, page.errors)
    browser.close()

print(f'{bad} failed')
sys.exit(1 if bad else 0)
