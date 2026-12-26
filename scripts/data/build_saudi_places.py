"""Makes data/saudi-places.json from Natural Earth (public domain).

Download ne_10m_admin_1_states_provinces.geojson and ne_10m_populated_places.geojson from
github.com/nvkelso/natural-earth-vector (folder geojson) next to this file, then run:
  python3 build_saudi_places.py ../../data/saudi-places.json
"""
import json,math,sys
def rdp(p,e):
    if len(p)<3: return p
    (x1,y1),(x2,y2)=p[0],p[-1]; L=math.hypot(x2-x1,y2-y1); m=0;k=0
    for i in range(1,len(p)-1):
        x,y=p[i]; d=abs((y2-y1)*x-(x2-x1)*y+x2*y1-y2*x1)/L if L else math.hypot(x-x1,y-y1)
        if d>m: m,k=d,i
    if m>e: return rdp(p[:k+1],e)[:-1]+rdp(p[k:],e)
    return [p[0],p[-1]]
AR={'Ash Sharqiyah':('eastern','المنطقة الشرقية'),'Al Hudud ash Shamaliyah':('northern-borders','الحدود الشمالية'),'Al Jawf':('jawf','الجوف'),'Najran':('najran','نجران'),'`Asir':('asir','عسير'),'Jizan':('jazan','جازان'),'Tabuk':('tabuk','تبوك'),'Al Madinah':('madinah','المدينة المنورة'),'Makkah':('makkah','مكة المكرمة'),'Ar Riyad':('riyadh','الرياض'),'Al Quassim':('qassim','القصيم'),"Ha'il":('hail','حائل'),'Al Bahah':('bahah','الباحة')}
FIX={'Dawmat al Jandal':'دومة الجندل','Qal at Bishah':'بيشة','Yanbu al Bahr':'ينبع'}
SKIP={'Al Hillah','An Nabk'}  # names we could not match to a town people know
reg=[]
for f in json.load(open('ne_10m_admin_1_states_provinces.geojson'))['features']:
    p=f['properties']
    if p.get('adm0_a3')!='SAU': continue
    g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    rings=[]
    for poly in polys:
        r=poly[0]; h=len(r)//2
        s=rdp(r[:h+1],.012)[:-1]+rdp(r[h:],.012)
        if len(s)>=4: rings.append([[round(x,3),round(y,3)] for x,y in s])
    i,n=AR[p['name']]; reg.append({'id':i,'name':n,'rings':rings})
towns=[]
for f in json.load(open('ne_10m_populated_places.geojson'))['features']:
    p=f['properties']
    if p.get('ADM0_A3')!='SAU' or p['NAME'] in SKIP: continue
    towns.append({'name':FIX.get(p['NAME'],p['NAME_AR'].replace('محافظة ','')),'lat':round(p['LATITUDE'],3),'lng':round(p['LONGITUDE'],3)})
towns.sort(key=lambda t:t['name'])
json.dump({'source':'Natural Earth 1:10m, public domain, naturalearthdata.com','regions':reg,'towns':towns},open(sys.argv[1],'w'),ensure_ascii=False,separators=(',',':'))
print(len(reg),sum(len(r) for x in reg for r in x['rings']),len(towns),[t['name'] for t in towns])
