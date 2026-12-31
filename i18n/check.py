import json,sys,pathlib
h=pathlib.Path(__file__).parent;en=json.load(open(h/'en.json'))
keep={'and_h','ios_h'}
for f in sorted(h.glob('*.json')):
    if f.name in('en.json','langs.json'):continue
    d=json.load(open(f));miss=[k for k in en if k not in d and k not in keep];extra=[k for k in d if k not in en]
    same=[k for k in d if d[k]==en[k] and k not in('o2h','gpl','ph_l')]
    if miss or extra or len(same)>8: print(f.stem,'missing',miss,'extra',extra,'same',same[:6])
print('checked')
