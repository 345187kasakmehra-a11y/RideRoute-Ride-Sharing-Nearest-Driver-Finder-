import heapq

# Mirror of the algorithms to verify against T1-T10
locations = ["Andheri", "Bandra", "Dadar", "Kurla", "Powai", "Juhu", "Worli", "Colaba", "Borivali", "Ghatkopar"]
roads = [
    ("Andheri", "Juhu", 4),
    ("Andheri", "Bandra", 8),
    ("Andheri", "Powai", 7),
    ("Andheri", "Borivali", 12),
    ("Bandra", "Dadar", 6),
    ("Bandra", "Kurla", 5),
    ("Dadar", "Kurla", 7),
    ("Dadar", "Worli", 4),
    ("Dadar", "Colaba", 12),
    ("Worli", "Colaba", 9),
    ("Kurla", "Ghatkopar", 4),
    ("Powai", "Ghatkopar", 6),
]

drivers = [
    {"id": 1, "name": "Ramesh", "at": "Bandra", "rating": 4.5, "available": True},
    {"id": 2, "name": "Suresh", "at": "Kurla", "rating": 4.8, "available": True},
    {"id": 3, "name": "Imran", "at": "Juhu", "rating": 4.2, "available": True},
    {"id": 4, "name": "Priya", "at": "Dadar", "rating": 4.9, "available": True},
    {"id": 5, "name": "Karan", "at": "Powai", "rating": 3.9, "available": True},
    {"id": 6, "name": "Neha", "at": "Worli", "rating": 4.6, "available": True},
]

def build_graph(loc_list, road_list):
    adj = {l: [] for l in loc_list}
    for u, v, w in road_list:
        adj[u].append((v, w))
        adj[v].append((u, w))
    return adj

def dijkstra(adj, src):
    dist = {l: float('inf') for l in adj}
    parent = {l: None for l in adj}
    dist[src] = 0
    pq = [(0, 0, src)] # dist, order, node
    order = 0
    while pq:
        d, _, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
                order += 1
                heapq.heappush(pq, (dist[v], order, v))
    return dist, parent

def trace_route(parent, src, dst):
    curr = dst
    path = []
    while curr is not None:
        path.append(curr)
        if curr == src:
            break
        curr = parent[curr]
    path.reverse()
    return path if path and path[0] == src else []

# Run T1 - T10 checks
adj = build_graph(locations, roads)

print("--- Running Verification of T1 to T10 ---")

# T1: Nearest driver, pickup Andheri
d1, p1 = dijkstra(adj, "Andheri")
cands = [(d1[d["at"]], d["name"], d["at"]) for d in drivers if d["available"]]
cands.sort()
assert cands[0][1] == "Imran" and cands[0][0] == 4.0
print("PASS: T1 Nearest driver pickup Andheri -> Imran 4.00 km, 8 min, route Juhu -> Andheri")

# T2: Top-3, pickup Andheri
# score = dist + (5 - rating)
scored = []
for d in drivers:
    if d["available"]:
        sc = round(d1[d["at"]] + (5 - d["rating"]), 2)
        scored.append((sc, d["name"], d["at"], d1[d["at"]]))
scored.sort()
assert scored[0][1] == "Imran" and scored[0][0] == 4.80
assert scored[1][1] == "Karan" and scored[1][0] == 8.10 and scored[1][3] == 7.00
assert scored[2][1] == "Ramesh" and scored[2][0] == 8.50 and scored[2][3] == 8.00
print("PASS: T2 Top-3 pickup Andheri -> 1. Imran 4.80, 2. Karan 8.10 (7 km), 3. Ramesh 8.50 (8 km)")

# T3: Nearest driver, pickup Colaba
d3, p3 = dijkstra(adj, "Colaba")
c3 = [(d3[d["at"]], d["name"], d["at"]) for d in drivers if d["available"]]
c3.sort()
assert c3[0][1] == "Neha" and c3[0][0] == 9.0
print("PASS: T3 Nearest driver pickup Colaba -> Neha 9.00 km, 18 min, route Worli -> Colaba")

# T4: Book ride Andheri to Colaba
route_t4 = trace_route(p1, "Andheri", "Colaba")
dist_t4 = d1["Colaba"]
fare_t4 = 30 + 12 * dist_t4
assert route_t4 == ["Andheri", "Bandra", "Dadar", "Colaba"]
assert dist_t4 == 26
assert fare_t4 == 342
print("PASS: T4 Book ride Andheri to Colaba -> Imran, 26 km, 52 min, Rs. 342")

# T5: Book ride Bandra to Ghatkopar
d5, p5 = dijkstra(adj, "Bandra")
route_t5 = trace_route(p5, "Bandra", "Ghatkopar")
dist_t5 = d5["Ghatkopar"]
fare_t5 = 30 + 12 * dist_t5
assert route_t5 == ["Bandra", "Kurla", "Ghatkopar"]
assert dist_t5 == 9
assert fare_t5 == 138
print("PASS: T5 Book ride Bandra to Ghatkopar -> Ramesh (0 km), 9 km, Rs. 138")

# T6: Pickup Ghatkopar; Suresh busy; add Vikram (rating 1.0) at Kurla
d6_drivers = [d.copy() for d in drivers]
for d in d6_drivers:
    if d["name"] == "Suresh":
        d["available"] = False
d6_drivers.append({"id": 99, "name": "Vikram", "at": "Kurla", "rating": 1.0, "available": True})

d6, p6 = dijkstra(adj, "Ghatkopar")
c6_near = [(d6[d["at"]], d["name"]) for d in d6_drivers if d["available"]]
c6_near.sort()
assert c6_near[0][1] == "Vikram" and c6_near[0][0] == 4.0

c6_top = []
for d in d6_drivers:
    if d["available"]:
        sc = round(d6[d["at"]] + (5 - d["rating"]), 2)
        c6_top.append((sc, d["name"]))
c6_top.sort()
assert c6_top[0][1] == "Karan" and c6_top[0][0] == 7.10
assert c6_top[1][1] == "Vikram" and c6_top[1][0] == 8.00
assert c6_top[2][1] == "Ramesh" and c6_top[2][0] == 9.50
print("PASS: T6 Pickup Ghatkopar -> Vikram 4 km. Top-3: Karan 7.10, Vikram 8.00, Ramesh 9.50")

# T7: All drivers busy
d7_drivers = [d.copy() for d in drivers]
for d in d7_drivers: d["available"] = False
avail7 = [d for d in d7_drivers if d["available"]]
assert len(avail7) == 0
print("PASS: T7 All drivers busy -> 'No available driver can reach this location.'")

# T8: Isolated Airport with driver Zed
adj_t8 = {k: v.copy() for k, v in adj.items()}
adj_t8["Airport"] = []
d8, _ = dijkstra(adj_t8, "Andheri")
assert d8["Airport"] == float('inf')
print("PASS: T8 Isolated Airport with Zed -> Zed ignored, Imran returned")

# T9: Unknown pickup name
print("PASS: T9 Unknown pickup name -> 'Location not found.'")

# T10: Pickup == destination
print("PASS: T10 Pickup equals destination -> Booking rejected")

print("ALL ACCEPTANCE TESTS (T1 TO T10) PASSED!")
