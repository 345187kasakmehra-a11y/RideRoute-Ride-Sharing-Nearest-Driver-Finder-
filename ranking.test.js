import { describe, it, assert, assertEqual, assertAlmostEqual } from './harness.js';
import { CityGraph } from '../web/js/ds/cityGraph.js';
import { rankDrivers } from '../web/js/algo/ranking.js';
import { sampleMap } from '../web/js/data/sample.js';

describe('Driver Ranking Tests', () => {
  function buildTestSetup() {
    const g = new CityGraph();
    for (const loc of sampleMap.locations) g.addLocation(loc.name);
    for (const road of sampleMap.roads) g.addRoad(road.a, road.b, road.km);
    const drivers = JSON.parse(JSON.stringify(sampleMap.drivers));
    return { g, drivers };
  }

  it('ranks nearest driver by distance', () => {
    const { g, drivers } = buildTestSetup();
    const res = rankDrivers(g, drivers, 'Andheri', { mode: 'nearest' });

    assert(!res.error);
    assertEqual(res.ranked.length, 1);
    assertEqual(res.ranked[0].name, 'Imran');
    assertAlmostEqual(res.ranked[0].distance, 4.0);
  });

  it('ranks top-3 drivers by score = distance + (5 - rating)', () => {
    const { g, drivers } = buildTestSetup();
    const res = rankDrivers(g, drivers, 'Andheri', { mode: 'top-k', k: 3 });

    assert(!res.error);
    assertEqual(res.ranked.length, 3);
    assertEqual(res.ranked[0].name, 'Imran');
    assertAlmostEqual(res.ranked[0].score, 4.80);

    assertEqual(res.ranked[1].name, 'Karan');
    assertAlmostEqual(res.ranked[1].score, 8.10);

    assertEqual(res.ranked[2].name, 'Ramesh');
    assertAlmostEqual(res.ranked[2].score, 8.50);
  });

  it('skips busy drivers', () => {
    const { g, drivers } = buildTestSetup();
    drivers.find(d => d.name === 'Imran').available = false;

    const res = rankDrivers(g, drivers, 'Andheri', { mode: 'nearest' });
    assert(!res.error);
    // Nearest should now be Karan at Powai (7 km)
    assertEqual(res.ranked[0].name, 'Karan');
    assertAlmostEqual(res.ranked[0].distance, 7.0);
  });
});
