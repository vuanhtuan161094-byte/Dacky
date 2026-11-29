#!/usr/bin/env python3
"""Summarize existing Dacky legal-progression JSON; never alter gameplay."""
import argparse
import json
from pathlib import Path


def ratio(n, d):
    return round(100 * n / d, 3) if isinstance(n, (int, float)) and isinstance(d, (int, float)) and d > 0 else None


def summarize(payload, strategy):
    record = next((x for x in payload['strategies'] if x['strategy'] == strategy), None)
    if record is None:
        raise ValueError('strategy not found')
    rows = []
    previous = None
    for h in record['history']:
        day = h['day']
        if previous and day <= previous['day']:
            raise ValueError('milestones must increase')
        ready, cap = h.get('readyArmy'), h.get('marchCapacity')
        prod, upkeep = h.get('foodProductionPerDay'), h.get('foodUpkeepPerDay')
        row = {'day': day, 'ready': ready, 'marching': h.get('marchingArmy'),
               'wounded': h.get('woundedArmy'), 'capacity': cap, 'ready_capacity_pct': ratio(ready, cap),
               'trained_cumulative': h.get('trained'), 'training_sites': h.get('trainingSites'),
               'active_heroes': h.get('activeHeroes'), 'max_hero_level': h.get('maxHeroLevel'),
               'official': h.get('official'), 'research_levels': h.get('research'),
               'food_production_day': prod, 'food_upkeep_day': upkeep,
               'food_margin_before_other_costs': prod-upkeep if isinstance(prod, (int, float)) and isinstance(upkeep, (int, float)) else None,
               'buzhou_floor': h.get('buzhou'), 'assaults': {}}
        for key, a in (h.get('assaults') or {}).items():
            if a is None:
                row['assaults'][key] = None
                continue
            total, remaining = a['total'], a['remaining']
            if not 0 <= remaining <= total:
                raise ValueError('invalid assault counts: ' + key)
            row['assaults'][key] = {'total': total, 'remaining': remaining,
                                    'cleared': total-remaining, 'cleared_pct': ratio(total-remaining, total)}
        if previous and isinstance(h.get('trained'), (int, float)) and isinstance(previous.get('trained'), (int, float)):
            row['trained_per_day_since_prior'] = round((h['trained']-previous['trained'])/(day-previous['day']), 3)
        rows.append(row)
        previous = h
    return {'strategy': strategy, 'rows': rows, 'action_failures': record.get('failures'),
            'note': 'Historical scenario diagnostics only. Ready excludes other pools; margin excludes construction/training/healing/trade; assault progress is not casualty count or predicted completion. Verify source SHA and policy independently.'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('report', nargs='?')
    p.add_argument('--strategy', default='endgame')
    p.add_argument('--selftest', action='store_true')
    a = p.parse_args()
    if a.selftest:
        data = {'strategies': [{'strategy':'endgame','failures':{},'history':[
            {'day':1,'readyArmy':10,'marchCapacity':100,'trained':0},
            {'day':3,'readyArmy':20,'marchCapacity':100,'trained':30,'foodProductionPerDay':50,'foodUpkeepPerDay':10,'assaults':{'buzhou:4':{'total':100,'remaining':80}}}]}]}
        rows = summarize(data, 'endgame')['rows']
        assert rows[1]['trained_per_day_since_prior'] == 15
        assert rows[1]['ready_capacity_pct'] == 20
        assert rows[1]['assaults']['buzhou:4']['cleared_pct'] == 20
        assert rows[1]['food_margin_before_other_costs'] == 40
        assert rows[0]['food_margin_before_other_costs'] is None
        print('PASS: synthetic milestone diagnostics')
        return
    if not a.report:
        p.error('report required unless --selftest')
    f = Path(a.report)
    if f.stat().st_size > 32_000_000:
        p.error('report too large; use a bounded checkpoint JSON')
    print(json.dumps(summarize(json.loads(f.read_text(encoding='utf-8')), a.strategy), ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
