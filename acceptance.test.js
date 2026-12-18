import { describe, it, assert, assertEqual, assertAlmostEqual, assertDeepEqual } from './harness.js';
import { CityGraph } from '../web/js/ds/cityGraph.js';
import { rankDrivers } from '../web/js/algo/ranking.js';
import { bookRide } from '../web/js/algo/booking.js';
import { sampleMap } from '../web/js/data/sample.js';

describe('Acceptance Tests (T1 to T10)', () => {
  function getFreshSetup() {
    const graph = new CityGraph();
    for (const loc of sampleMap.locations) graph.addLocation(loc.name);
    for (const road of sampleMap.roads) graph.addRoad(road.a, road.b, road.km);
    const drivers = JSON.parse(JSON.stringify(sampleMap.drivers));
    return { graph, drivers };
  }

  it('T1: Nearest driver, pickup Andheri', () => {
    const { graph, drivers } = getFreshSetup();
    const res = rankDrivers(graph, drivers, 'Andheri', { mode: 'nearest' });

    assert(!res.error);
    assertEqual(res.ranked.length, 1);
    const top = res.ranked[0];
    assertEqual(top.name, 'Imran');
    assertEqual(top.at, 'Juhu');
    assertAlmostEqual(top.distance, 4.00);
    assertEqual(top.etaMinutes, 8);
    assertDeepEqual(top.route, ['Juhu', 'Andheri']);
  });

  it('T2: Top-3, pickup Andheri', () => {
    const { graph, drivers } = getFreshSetup();
    const res = rankDrivers(graph, drivers, 'Andheri', { mode: 'top-k', k: 3 });

    assert(!res.error);
    assertEqual(res.ranked.length, 3);

    assertEqual(res.ranked[0].name, 'Imran');
    assertAlmostEqual(res.ranked[0].score, 4.80);

    assertEqual(res.ranked[1].name, 'Karan');
    assertEqual(res.ranked[1].at, 'Powai');
    assertAlmostEqual(res.ranked[1].distance, 7.00);
    assertAlmostEqual(res.ranked[1].score, 8.10);

    assertEqual(res.ranked[2].name, 'Ramesh');
    assertEqual(res.ranked[2].at, 'Bandra');
    assertAlmostEqual(res.ranked[2].distance, 8.00);
    assertAlmostEqual(res.ranked[2].score, 8.50);
  });

  it('T3: Nearest driver, pickup Colaba', () => {
    const { graph, drivers } = getFreshSetup();
    const res = rankDrivers(graph, drivers, 'Colaba', { mode: 'nearest' });

    assert(!res.error);
    const top = res.ranked[0];
    assertEqual(top.name, 'Neha');
    assertEqual(top.at, 'Worli');
    assertAlmostEqual(top.distance, 9.00);
    assertEqual(top.etaMinutes, 18);
    assertDeepEqual(top.route, ['Worli', 'Colaba']);
  });

  it('T4: Book ride, Andheri to Colaba', () => {
    const { graph, drivers } = getFreshSetup();
    const res = bookRide(graph, drivers, 'Andheri', 'Colaba');

    assert(res.success);
    assertEqual(res.driver.name, 'Imran');
    assertDeepEqual(res.tripRoute, ['Andheri', 'Bandra', 'Dadar', 'Colaba']);
    assertAlmostEqual(res.tripDistance, 26.0);
    assertEqual(res.tripMinutes, 52);
    assertAlmostEqual(res.fare, 342.0);

    const movedDriver = res.updatedDrivers.find(d => d.id === res.driver.driverId);
    assertEqual(movedDriver.at, 'Colaba');
    assert(movedDriver.available);
  });

  it('T5: Book ride, Bandra to Ghatkopar', () => {
    const { graph, drivers } = getFreshSetup();
    const res = bookRide(graph, drivers, 'Bandra', 'Ghatkopar');

    assert(res.success);
    assertEqual(res.driver.name, 'Ramesh');
    assertAlmostEqual(res.driverDistance, 0.0);
    assertDeepEqual(res.tripRoute, ['Bandra', 'Kurla', 'Ghatkopar']);
    assertAlmostEqual(res.tripDistance, 9.0);
    assertAlmostEqual(res.fare, 138.0);
  });

  it('T6: Pickup Ghatkopar; Suresh busy; add Vikram (rating 1.0) at Kurla', () => {
    const { graph, drivers } = getFreshSetup();
    drivers.find(d => d.name === 'Suresh').available = false;
    drivers.push({ id: 99, name: 'Vikram', at: 'Kurla', rating: 1.0, available: true });

    // Nearest by distance
    const nearRes = rankDrivers(graph, drivers, 'Ghatkopar', { mode: 'nearest' });
    assertEqual(nearRes.ranked[0].name, 'Vikram');
    assertAlmostEqual(nearRes.ranked[0].distance, 4.00);

    // Top-3 by score
    const topRes = rankDrivers(graph, drivers, 'Ghatkopar', { mode: 'top-k', k: 3 });
    assertEqual(topRes.ranked[0].name, 'Karan');
    assertAlmostEqual(topRes.ranked[0].score, 7.10);

    assertEqual(topRes.ranked[1].name, 'Vikram');
    assertAlmostEqual(topRes.ranked[1].score, 8.00);

    assertEqual(topRes.ranked[2].name, 'Ramesh');
    assertAlmostEqual(topRes.ranked[2].score, 9.50);
  });

  it('T7: All drivers busy, pickup Andheri', () => {
    const { graph, drivers } = getFreshSetup();
    drivers.forEach(d => (d.available = false));

    const res = rankDrivers(graph, drivers, 'Andheri');
    assertEqual(res.error, 'No available driver can reach this location.');
  });

  it('T8: Add isolated location Airport with driver Zed; pickup Andheri', () => {
    const { graph, drivers } = getFreshSetup();
    graph.addLocation('Airport');
    drivers.push({ id: 100, name: 'Zed', at: 'Airport', rating: 5.0, available: true });

    const res = rankDrivers(graph, drivers, 'Andheri', { mode: 'nearest' });
    assert(!res.error);
    assertEqual(res.ranked[0].name, 'Imran');
  });

  it('T9: Unknown pickup name', () => {
    const { graph, drivers } = getFreshSetup();
    const res = rankDrivers(graph, drivers, 'NonExistentCity');
    assertEqual(res.error, 'Location not found.');
  });

  it('T10: Pickup equals destination when booking', () => {
    const { graph, drivers } = getFreshSetup();
    const res = bookRide(graph, drivers, 'Andheri', 'Andheri');
    assert(!res.success);
    assert(res.error.toLowerCase().includes('same') || res.error.toLowerCase().includes('equal'));
  });
});
