# Public Japanese people from Wikidata (CC0): kanji label, kana reading (P1814), English label.
# python3 -I fetch.py out.json            athletes
# python3 -I fetch.py out.json others     people known for something else, for a list nothing was worked on
import json,sys,time,urllib.parse,urllib.request
occ={'baseball':'Q10871364','football':'Q937857','judo':'Q6665249','volleyball':'Q15117302','swimming':'Q10843402','skating':'Q13219587','tennis':'Q10833314','golf':'Q11303721','athletics':'Q11513337','sumo':'Q10841764'}
if sys.argv[2:]==['others']:
    occ={'actor':'Q33999','singer':'Q177220','politician':'Q82955','writer':'Q36180','comedian':'Q245068','voice actor':'Q2405480','composer':'Q36834','director':'Q2526255','manga artist':'Q191633','announcer':'Q1371925'}
out={}
for sport,q in occ.items():
    query=f'''SELECT ?p ?ja ?kana ?en ?n WHERE {{ ?p wdt:P106 wd:{q}; wdt:P27 wd:Q17; wdt:P1814 ?kana; wikibase:sitelinks ?n.
      ?p rdfs:label ?ja FILTER(lang(?ja)="ja") ?p rdfs:label ?en FILTER(lang(?en)="en") }} ORDER BY DESC(?n) LIMIT 1500'''
    req=urllib.request.Request('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(query),headers={'User-Agent':'name-search-trial/0.1 (generic client)'})
    try:
        rows=json.load(urllib.request.urlopen(req,timeout=50))['results']['bindings']
    except Exception as e:
        print(sport,'failed',e,file=sys.stderr); continue
    for r in rows:
        out.setdefault(r['p']['value'].rsplit('/',1)[1],{'sport':sport,'ja':r['ja']['value'],'kana':r['kana']['value'],'en':r['en']['value'],'n':int(r['n']['value'])})
    print(sport,len(rows)); time.sleep(1)
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
print(len(out))
