import sys,json,os
sys.path.insert(0,'../design')
from lib import IC,ic,G,L,S,M,B
U={'hens':'3705c0117546ee948c8fd93ae9c8dc1d','trays':'94eb6b2b99f6ef03426e0d472f4b21a5','eggs':'22107029a305708c90b7f5a8260cc6b8','chick':'6756b47f333f357c3b437b8c7977d7a8','house':'66b22cd8b2204f03bbd7463ff07932ee','layers':'f5faafb11938ceca2e61bae7cbcba195','broilers':'f5e86aad207626fc094c1b353a15a972','feeders':'3dc5b8ae3bddb08f8781e89a277e8ad5'}
ALT={'hens':'Hens eating melon rinds in the sun','trays':'Fresh eggs stacked in bright coloured trays','eggs':'A tray of brown eggs','chick':'A yellow day-old chick held in two hands','house':'A farmer walking through a warm, well-lit chick house','layers':'Brown laying hens reaching for feed','broilers':'White broiler chickens behind wire netting','feeders':'Young chickens at a red feeder in a long poultry house'}
IC.update(clock='<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',play='<path d="M8 5l11 7-11 7V5Z"/>',down='<path d="M12 4v12M6.500 11l5.500 5.500 5.500-5.500M5 20h14"/>',phone='<path d="M6 3h4l1.500 5-2.500 2a13 13 0 0 0 5 5l2-2.500 5 1.500v4c0 1-1 2-2 2C10.500 20 4 13.500 4 5c0-1 1-2 2-2Z"/>',flag='<path d="M5 21V4h13l-3 4.500 3 4.500H5"/>',edit='<path d="M4 20h4L20 8l-4-4L4 16v4Z"/>',out='<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',link='<path d="M10 14l4-4M8 11l-2.500 2.500a3.500 3.500 0 0 0 5 5L13 16M16 13l2.500-2.500a3.500 3.500 0 0 0-5-5L11 8"/>',users='<circle cx="9" cy="9" r="3.500"/><path d="M2.500 19c.8-3.500 3.500-5 6.500-5s5.700 1.500 6.500 5M16 6a3 3 0 0 1 0 6M18.500 14.500c1.700.8 2.700 2.300 3 4.500"/>',chart='<path d="M5 20V11M12 20V5M19 20v-7"/>')
F='font-family: Onest, system-ui, sans-serif'
W='box-sizing: border-box; width: 100%; max-width: 1240px; margin: 0 auto; padding-left: clamp(16px, 4vw, 40px); padding-right: clamp(16px, 4vw, 40px)'
def img(k,st,alt=None): return f'<img src="/_blob/{U[k]}" alt="{ALT[k] if alt is None else alt}" style="display: block; object-fit: cover; {st}">'
def a(t,h,p='lime',x='',i=''):
    c={'lime':f'background: {L}; color: {G}; border: 1.500px solid {L}','line':f'background: transparent; color: {G}; border: 1.500px solid {G}','dark':f'background: {G}; color: #ffffff; border: 1.500px solid {G}','ghost':'background: transparent; color: #ffffff; border: 1.500px solid #8aa595'}[p]
    return f'<a href="{h}.dc.html" style="box-sizing: border-box; min-height: 52px; padding: 13px 24px; border-radius: 14px; {c}; font-size: 16px; font-weight: 600; line-height: 1.4; display: inline-flex; align-items: center; justify-content: center; gap: 10px; text-align: center; text-decoration: none; {x}">{t}{ic(i,20) if i else ""}</a>'
def b(t,p='line',x='',i='',ty='button'):
    c={'lime':f'background: {L}; color: {G}; border: 1.500px solid {L}','line':f'background: #ffffff; color: {G}; border: 1.500px solid {B}'}[p]
    return f'<button type="{ty}" style="box-sizing: border-box; min-height: 48px; padding: 0 18px; border-radius: 14px; {c}; font: 600 15px Onest, system-ui, sans-serif; display: inline-flex; align-items: center; justify-content: center; gap: 9px; cursor: pointer; {x}">{ic(i,19) if i else ""}{t}</button>'
def h1(t,x=''): return f'<h1 style="margin: 0; font-size: clamp(34px, 4.600vw, 56px); font-weight: 600; line-height: 1.060; letter-spacing: -0.035em; text-wrap: balance; {x}">{t}</h1>'
def h2(t,x=''): return f'<h2 style="margin: 0; font-size: clamp(27px, 3.200vw, 40px); font-weight: 600; line-height: 1.120; letter-spacing: -0.030em; text-wrap: balance; {x}">{t}</h2>'
def h3(t,x=''): return f'<h3 style="margin: 0; font-size: 20px; font-weight: 600; line-height: 1.250; letter-spacing: -0.015em; {x}">{t}</h3>'
def p(t,x=''): return f'<p style="margin: 0; font-size: 17px; line-height: 1.550; color: {M}; {x}">{t}</p>'
def grid(inner,n=300,gap=20,x=''): return f'<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, {n}px), 1fr)); gap: {gap}px; {x}">{inner}</div>'
def col(inner,gap=16,x=''): return f'<div style="display: flex; flex-direction: column; gap: {gap}px; min-width: 0; {x}">{inner}</div>'
def row(inner,gap=12,x=''): return f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: {gap}px; {x}">{inner}</div>'
def meta(i,t,x=''): return f'<span style="display: inline-flex; align-items: center; gap: 8px; font-size: 15px; {x}">{ic(i,19)}<span>{t}</span></span>'
def tag(t,x=''): return f'<span style="display: inline-block; padding: 5px 11px; border-radius: 4px 12px 4px 12px; background: {L}; color: {G}; font-size: 14px; font-weight: 600; {x}">{t}</span>'
def band(inner,x='',pad='clamp(44px, 6vw, 80px)'): return f'<section style="{x}"><div style="{W}; padding-top: {pad}; padding-bottom: {pad}">{inner}</div></section>'
def slot(t,x): return f'<div data-picture-slot style="background: #dfe8d6; color: {G}; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 14px; {x}">{t}</div>'
def face(n,s=44,c='#dfe8d6'): return f'<span aria-hidden="true" style="flex: none; width: {s}px; height: {s}px; border-radius: 6px {s//3}px 6px {s//3}px; background: {c}; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: {max(14,s//3)}px">{n[0]}</span>'
def mark(c='#ffffff',m=L): return f'<a href="Main.dc.html" aria-label="Agro Inspo home" style="display: flex; align-items: center; gap: 9px; color: {c}; font-size: 19px; font-weight: 600; letter-spacing: -0.030em; text-decoration: none; min-height: 44px"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style="flex: none"><path d="M7 22.500C7 14 12.500 8 22 7.500c.4 8.600-5.400 15-15 15Z" fill="{m}"></path><path d="M12.500 26.500C13.200 21 17 16.600 25 15.600c-.1 6.400-4.700 10.900-12.500 10.900Z" fill="{m}" opacity=".6"></path></svg>Agro Inspo</a>'
NAV=[('Webinars','Webinars'),('Learn','Learn'),('E-books','Books'),('Forum','Forum'),('About','About')]
def hdr(on='',member=False):
    def l(t,h,x=''): return f'<a href="{h}.dc.html" {CUR if t==on else ""} style="color: #ffffff; font-size: 16px; font-weight: {600 if t==on else 500}; text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; {"box-shadow: inset 0 -3px 0 "+L if t==on else ""}; {x}">{t}</a>'
    me=('My account','Account') if member else ('Log in','Login')
    links=''.join(l(*n) for n in NAV)
    mob=''.join(l(*n,x='min-height: 52px; font-size: 18px; box-shadow: none; border-bottom: 1px solid #2f5a44') for n in NAV+[me])
    return f'''<header style="background: {G}; color: #ffffff; position: relative; z-index: 5"><div style="{W}; min-height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 20px">
{mark()}
<nav class="wide" aria-label="Main" style="gap: 28px">{links}</nav>
<div class="wide" style="gap: 20px; align-items: center">{l(*me)}{a("Join a webinar","Webinar",x="min-height: 44px; padding: 9px 18px; font-size: 15px")}</div>
<details class="mm"><summary style="list-style: none; min-height: 44px; padding: 0 14px; border: 1.500px solid #8aa595; border-radius: 12px; display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600; cursor: pointer">{ic("menu",20)}Menu</summary><nav aria-label="Phone menu" style="position: absolute; left: 0; right: 0; top: 72px; background: {G}; padding: 6px 16px 22px; display: flex; flex-direction: column">{mob}{a("Join a webinar","Webinar",x="margin-top: 18px")}</nav></details>
</div></header>'''
def ftr():
    cols=[('Learn',[('Webinars','Webinars'),('Articles','Learn'),('E-books','Books'),('Forum','Forum')]),('Agro Inspo',[('About us','About'),('Contact','About'),('Your account','Account')]),('The small print',[('Terms','Policies'),('Refunds','Policies'),('Privacy','Policies')])]
    c=''.join(f'<nav aria-label="{t}" style="display: flex; flex-direction: column; gap: 2px"><p style="margin: 0 0 6px; font-size: 15px; font-weight: 600; color: {L}">{t}</p>'+''.join(f'<a href="{h}.dc.html" style="color: #ffffff; font-size: 16px; text-decoration: none; min-height: 36px; display: flex; align-items: center">{n}</a>' for n,h in ls)+'</nav>' for t,ls in cols)
    return f'''<footer style="background: {G}; color: #ffffff"><div style="{W}; padding-top: 52px; padding-bottom: 36px">{grid(col(mark()+f'<p style="margin: 0; font-size: 16px; line-height: 1.500; color: #d5e2d3; max-width: 30ch">Practical farming and agribusiness lessons from people who do the work.</p>',10)+c,190,32)}
<p style="margin: 40px 0 0; padding-top: 18px; border-top: 1px solid #2f5a44; font-size: 14px; line-height: 1.500; color: #b9cbb9">Sample dates, prices and posts are shown in this design. Photos from Wikimedia Commons: Goleba Baitse, Ei'eke, Marvellousdurowaiye and Utibe Noah Silas (CC BY-SA 4.0), safaritravelplus (CC0), USDA (public domain).</p></div></footer>'''
def inp(id,label,ty='text',val='',hint='',auto='off'):
    h=f'<p id="{id}-h" style="margin: 0; font-size: 14px; color: {M}">{hint}</p>' if hint else ''
    return f'<div style="display: flex; flex-direction: column; gap: 7px; min-width: 0"><label for="{id}" style="font-size: 15px; font-weight: 600">{label}</label><input id="{id}" type="{ty}" value="{val}" autocomplete="{auto}" {"aria-describedby="+chr(34)+id+"-h"+chr(34) if hint else ""} style="box-sizing: border-box; width: 100%; height: 52px; padding: 0 16px; border: 1.500px solid {B}; border-radius: 12px; background: #ffffff; color: {G}; font: 400 16px Onest, system-ui, sans-serif">{h}</div>'
def area(id,label,val='',rows=6,hint=''):
    h=f'<p style="margin: 0; font-size: 14px; color: {M}">{hint}</p>' if hint else ''
    return f'<div style="display: flex; flex-direction: column; gap: 7px"><label for="{id}" style="font-size: 15px; font-weight: 600">{label}</label><textarea id="{id}" rows="{rows}" style="box-sizing: border-box; width: 100%; padding: 14px 16px; border: 1.500px solid {B}; border-radius: 12px; background: #ffffff; color: {G}; font: 400 16px/1.550 Onest, system-ui, sans-serif; resize: vertical">{val}</textarea>{h}</div>'
def sel(id,label,opts): return f'<div style="display: flex; flex-direction: column; gap: 7px; min-width: 0"><label for="{id}" style="font-size: 15px; font-weight: 600">{label}</label><select id="{id}" style="box-sizing: border-box; width: 100%; height: 52px; padding: 0 14px; border: 1.500px solid {B}; border-radius: 12px; background: #ffffff; color: {G}; font: 400 16px Onest, system-ui, sans-serif">'+''.join(f'<option>{o}</option>' for o in opts)+'</select></div>'
CUR='aria-current="page"'
PAGES={}
def page(name,title,h,body,css=''):
    PAGES[name]=(title,h)
    def w(n,wd,ht,bd):
        pv=json.dumps({"$preview":{"width":wd,"height":ht}})
        open(f'project/{n}.dc.html','w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap">
<style>
body{{margin:0;background:#ffffff}}
a{{color:{G}}}a:hover{{color:#3d6b1f}}
summary::-webkit-details-marker{{display:none}}
:focus-visible{{outline:3px solid #7fa51a;outline-offset:2px}}
.wide{{display:flex}}.mm{{display:none}}
@media (max-width:900px){{.wide{{display:none}}.mm{{display:block}}}}
{css}
</style>
</helmet>
<div style="{F}; color: {G}; background: #ffffff; overflow-x: clip">
{bd}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{pv}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
''')
    w(name,1280,h,body); return lambda ph: w('Phone'+name,390,ph,body)
