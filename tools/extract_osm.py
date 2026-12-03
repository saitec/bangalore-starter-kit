#!/usr/bin/env python3
"""Builds city.json from OpenStreetMap.

1. Fetches every building, road, lake, park, tree, café, pub and the metro line
   around the three neighbourhood centres through the Overpass API.
2. Projects them to local metres, clips each to a circular island, estimates
   missing building heights, and writes one compact city.json.

    python3 tools/extract_osm.py            # fetch + build
    python3 tools/extract_osm.py --no-fetch # rebuild from cached raw/*.json

Map data © OpenStreetMap contributors, ODbL. The output is ODbL too.
"""
import os,sys,time,urllib.request,urllib.parse
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW=os.path.join(ROOT,'tools','raw');os.makedirs(RAW,exist_ok=True)
MIRRORS=['https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass-api.de/api/interpreter']
QUERY="""[out:json][timeout:190];
(way[building](around:{r},{lat},{lon});
 way[highway](around:{r},{lat},{lon});
 way[natural=water](around:{r},{lat},{lon});relation[natural=water](around:{r},{lat},{lon});
 way[leisure~"park|garden|pitch|playground"](around:{r},{lat},{lon});
 way[landuse~"grass|recreation_ground|forest"](around:{r},{lat},{lon});
 way[railway~"subway|light_rail|rail"](around:{r},{lat},{lon});
 node[natural=tree](around:{r},{lat},{lon});
 node[amenity~"pub|bar|cafe|restaurant|biergarten"](around:{r},{lat},{lon});
 node[railway=station](around:{r},{lat},{lon});
);out geom;"""
def fetch(name,lat,lon,r):
    q=QUERY.format(r=r,lat=lat,lon=lon)
    for attempt in range(6):
        for url in MIRRORS:
            try:
                data=urllib.request.urlopen(url,urllib.parse.urlencode({'data':q}).encode(),timeout=200).read()
                if data[:1]==b'{':
                    open(os.path.join(RAW,name+'.json'),'wb').write(data);print('fetched',name,len(data));return
            except Exception as e: print('  ',url,e)
            time.sleep(4)
    sys.exit('could not fetch '+name)
import json, math, hashlib
AREAS=[('indiranagar',12.9755,77.6400,800),('koramangala',12.9355,77.6195,950),('hsr',12.9150,77.6410,950)]
LAT0=sum(a[1] for a in AREAS)/3; LON0=sum(a[2] for a in AREAS)/3
KX=math.cos(math.radians(LAT0))*111320; KZ=110540
def proj(lat,lon,c):  # local meters relative to island center, north=-z
    return ((lon-c[1])*KX, -(lat-c[0])*KZ)
Q=2 # half-metre ints
ROADW={'trunk':16,'primary':14,'secondary':11,'tertiary':9,'unclassified':6,'residential':6,'living_street':5,'service':4,'trunk_link':8,'primary_link':8,'secondary_link':7,'tertiary_link':6}
RCLS={'trunk':0,'primary':0,'trunk_link':0,'primary_link':0,'secondary':1,'secondary_link':1,'tertiary':2,'tertiary_link':2}
def h32(s): return int(hashlib.md5(str(s).encode()).hexdigest()[:8],16)
def clipline(pts,R):
    out=[];cur=[]
    def inside(p): return p[0]**2+p[1]**2<=R*R
    for i,p in enumerate(pts):
        if i==0:
            if inside(p): cur=[p]
            continue
        a=pts[i-1];b=p
        ia,ib=inside(a),inside(b)
        if ia and ib: cur.append(b); continue
        # intersect segment with circle
        dx,dz=b[0]-a[0],b[1]-a[1]
        A=dx*dx+dz*dz; B=2*(a[0]*dx+a[1]*dz); C=a[0]**2+a[1]**2-R*R
        disc=B*B-4*A*C
        ts=[]
        if A>0 and disc>=0:
            s=math.sqrt(disc); ts=sorted(t for t in [(-B-s)/(2*A),(-B+s)/(2*A)] if 0<=t<=1)
        P=lambda t:(a[0]+dx*t,a[1]+dz*t)
        if ia and not ib:
            if ts: cur.append(P(ts[0]))
            if len(cur)>1: out.append(cur)
            cur=[]
        elif not ia and ib:
            cur=[P(ts[-1])] if ts else []
            cur.append(b)
        else:
            if len(ts)==2: out.append([P(ts[0]),P(ts[1])])
    if len(cur)>1: out.append(cur)
    return out
def area(p):
    return 0.5*sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))
def flat(pts): 
    r=[]
    for x,z in pts: r+= [round(x*Q),round(z*Q)]
    return r
if '--no-fetch' not in sys.argv:
    for a in AREAS: fetch(*a)
islands=[]
for name,lat,lon,R in AREAS:
    c=(lat,lon)
    els=json.load(open(os.path.join(RAW,f'{name}.json')))['elements']
    B=[];RD=[];W=[];G=[];TR=[];POI=[];M=[];ST=[]
    for e in els:
        t=e.get('tags',{})
        if e['type']=='node':
            x,z=proj(e['lat'],e['lon'],c)
            if x*x+z*z>(R-15)**2: continue
            if t.get('natural')=='tree': TR+=[round(x*Q),round(z*Q)]
            elif t.get('railway')=='station': ST.append([t.get('name',''),round(x),round(z)])
            elif 'amenity' in t:
                a=t['amenity']; k=0 if ('pub' in a or 'bar' in a or 'biergarten' in a) else 1 if 'cafe' in a else 2
                POI.append([k,round(x),round(z),t.get('name','')])
            continue
        if e['type']=='way' and 'geometry' in e:
            pts=[proj(g['lat'],g['lon'],c) for g in e['geometry']]
        elif e['type']=='relation':
            pts=None
            for m in e.get('members',[]):
                if m.get('role')=='outer' and 'geometry' in m:
                    pts=[proj(g['lat'],g['lon'],c) for g in m['geometry']]; break
            if not pts: continue
        else: continue
        if 'building' in t:
            if pts[0]==pts[-1]: pts=pts[:-1]
            if len(pts)<3: continue
            cx=sum(p[0] for p in pts)/len(pts); cz=sum(p[1] for p in pts)/len(pts)
            if cx*cx+cz*cz>(R-20)**2: continue
            if abs(area(pts))<6: continue
            hh=None
            try:
                if 'height' in t: hh=float(t['height'].replace('m','').strip())
                elif 'building:levels' in t: hh=float(t['building:levels'])*3.3+1
            except: hh=None
            est=0
            if not hh:
                est=1; r=h32(e['id'])%100; ar=abs(area(pts))
                lv=1 if r<12 else 2 if r<40 else 3 if r<75 else 4 if r<92 else 5
                if ar>900: lv+=2
                if ar>2500: lv+=3
                if t.get('building') in('house','residential','hut','garage','shed'): lv=min(lv,3)
                hh=lv*3.3+1
            hh=max(3,min(hh,120))
            bt=t.get('building'); typ=0 if bt in('house','residential','detached','terrace') else 1 if bt in ('apartments',) else 2 if bt in('commercial','retail','office','industrial','hotel','mall') else 3
            if area(pts)<0: pts=pts[::-1]
            B.append([round(hh*2),typ,t.get('name',''),flat(pts)])
        elif 'highway' in t:
            hw=t['highway']
            if hw not in ROADW: continue
            for seg in clipline(pts,R-6):
                RD.append([RCLS.get(hw,3),ROADW[hw],t.get('name',''),flat(seg)])
        elif t.get('railway') in('subway','light_rail','rail'):
            for seg in clipline(pts,R-6): M.append(flat(seg))
        elif t.get('natural')=='water' or t.get('leisure') in('park','garden','pitch','playground') or t.get('landuse') in('grass','recreation_ground','forest'):
            if pts[0]==pts[-1]: pts=pts[:-1]
            if len(pts)<3: continue
            # clip polygon crudely: drop if centroid outside, clamp pts to circle
            cl=[]
            for x,z in pts:
                d=math.hypot(x,z)
                if d>R-8: x,z=x*(R-8)/d,z*(R-8)/d
                cl.append((x,z))
            if abs(area(cl))<20: continue
            if area(cl)<0: cl=cl[::-1]
            (W if t.get('natural')=='water' else G).append(flat(cl))
    ox,oz=(lon-LON0)*KX, -(lat-LAT0)*KZ
    islands.append(dict(k=name,R=R,off=[round(ox),round(oz)],b=B,r=RD,w=W,g=G,t=TR,poi=POI,m=M,st=ST))
    print(name,len(B),len(RD),len(W),len(G),len(TR)//2,len(POI),len(M),ST)
out=os.path.join(ROOT,'city.json')
json.dump(dict(q=Q,isl=islands),open(out,'w'),separators=(',',':'),ensure_ascii=False)
print('wrote',out,os.path.getsize(out),'bytes')
