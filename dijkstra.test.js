import { describe, it, assert, assertEqual, assertAlmostEqual } from './harness.js';
import { CityGraph } from '../web/js/ds/cityGraph.js';
import { runDijkstra, dijkstraSteps } from '../web/js/algo/dijkstra.js';
import { sampleMap } from '../web/js/data/sample.js';

describe('Dijkstra Algorithm Tests', () => {
  function buildSampleGraph() {
    const g = new CityGraph();
    for (const loc of sampleMap.locations) {
      g.addLocation(loc.name);
    }
    for (const road of sampleMap.roads) {
      g.addRoad(road.a, road.b, road.km);
    }
    return g;
  }

  it('computes shortest distances from Andheri', () => {
    const g = buildSampleGraph();
    const andheriId = g.find('Andheri');
    const res = runDijkstra(g, andheriId);

    assertAlmostEqual(res.dist[g.find('Andheri')], 0);
    assertAlmostEqual(res.dist[g.find('Juhu')], 4);
    assertAlmostEqual(res.dist[g.find('Powai')], 7);
    assertAlmostEqual(res.dist[g.find('Bandra')], 8);
    assertAlmostEqual(res.dist[g.find('Kurla')], 13);
    assertAlmostEqual(res.dist[g.find('Dadar')], 14);
    assertAlmostEqual(res.dist[g.find('Borivali')], 12);
    assertAlmostEqual(res.dist[g.find('Worli')], 18);
    assertAlmostEqual(res.dist[g.find('Colaba')], 26);
    assertAlmostEqual(res.dist[g.find('Ghatkopar')], 13);
  });

  it('yields step generator events with snapshots', () => {
    const g = buildSampleGraph();
    const andheriId = g.find('Andheri');
    const steps = [];
    for (const step of dijkstraSteps(g, andheriId)) {
      steps.push(step);
    }

    assert(steps.length > 5, 'Should produce multiple step events');
    assertEqual(steps[0].type, 'init');
    assertEqual(steps[steps.length - 1].type, 'done');

    const types = new Set(steps.map(s => s.type));
    assert(types.has('init'));
    assert(types.has('pop'));
    assert(types.has('relax'));
    assert(types.has('finalize'));
    assert(types.has('done'));
  });

  it('keeps disconnected nodes at Infinity', () => {
    const g = buildSampleGraph();
    const islandId = g.addLocation('IsolatedIsland');
    const andheriId = g.find('Andheri');
    const res = runDijkstra(g, andheriId);

    assertEqual(res.dist[islandId], Infinity);
    assertEqual(res.parent[islandId], -1);
  });
});
