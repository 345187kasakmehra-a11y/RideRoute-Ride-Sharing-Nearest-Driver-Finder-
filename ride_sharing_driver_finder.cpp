/*
 * RideRoute: Ride-Sharing Nearest Driver Finder
 * Data Structures Mini Project
 * Prepared for: Kasak Mehra, Roll No. 7234, Second Year Computer Engineering,
 * Army Institute of Technology, Pune
 *
 * Core Data Structures & Algorithms:
 * 1. Custom Min-Heap (Array-based, 0-indexed, with insertion tie-breaking)
 * 2. CityGraph (Adjacency List with string name lookup)
 * 3. Dijkstra's Shortest Path Algorithm (Lazy deletion via Min-Heap)
 * 4. Driver Ranking (Nearest by distance or Top-K by score = dist + (5 - rating))
 */

#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <cmath>
#include <iomanip>
#include <map>
#include <cassert>

using namespace std;

// --- Data Structures ---

struct HeapEntry {
    double key;
    int value;
    int order; // For deterministic tie-breaking
};

class MinHeap {
private:
    vector<HeapEntry> heap;
    int insertCounter;

    void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (heap[i].key < heap[parent].key || 
               (heap[i].key == heap[parent].key && heap[i].order < heap[parent].order)) {
                swap(heap[i], heap[parent]);
                i = parent;
            } else {
                break;
            }
        }
    }

    void siftDown(int i) {
        int n = heap.size();
        while (2 * i + 1 < n) {
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            int best = i;

            if (heap[left].key < heap[best].key || 
               (heap[left].key == heap[best].key && heap[left].order < heap[best].order)) {
                best = left;
            }
            if (right < n && (heap[right].key < heap[best].key || 
               (heap[right].key == heap[best].key && heap[right].order < heap[best].order))) {
                best = right;
            }

            if (best != i) {
                swap(heap[i], heap[best]);
                i = best;
            } else {
                break;
            }
        }
    }

public:
    MinHeap() : insertCounter(0) {}

    void push(double key, int value) {
        heap.push_back({key, value, ++insertCounter});
        siftUp(heap.size() - 1);
    }

    HeapEntry pop() {
        if (heap.empty()) return {-1.0, -1, -1};
        HeapEntry root = heap[0];
        heap[0] = heap.back();
        heap.pop_back();
        if (!heap.empty()) {
            siftDown(0);
        }
        return root;
    }

    HeapEntry peek() const {
        if (heap.empty()) return {-1.0, -1, -1};
        return heap[0];
    }

    bool isEmpty() const { return heap.empty(); }
    int size() const { return heap.size(); }
};

struct Edge {
    int to;
    double km;
};

class CityGraph {
private:
    map<string, int> nameToId;
    vector<string> idToName;
    vector<vector<Edge>> adj;

    string toLower(const string& s) const {
        string res = s;
        transform(res.begin(), res.end(), res.begin(), ::tolower);
        return res;
    }

public:
    int addLocation(const string& name) {
        string lower = toLower(name);
        if (nameToId.find(lower) != nameToId.end()) {
            return nameToId[lower];
        }
        int id = idToName.size();
        nameToId[lower] = id;
        idToName.push_back(name);
        adj.push_back({});
        return id;
    }

    bool addRoad(const string& a, const string& b, double km) {
        if (km <= 0) return false;
        int u = addLocation(a);
        int v = addLocation(b);
        if (u == v) return false;

        for (auto& edge : adj[u]) {
            if (edge.to == v) {
                edge.km = km;
                for (auto& revEdge : adj[v]) {
                    if (revEdge.to == u) revEdge.km = km;
                }
                return true;
            }
        }

        adj[u].push_back({v, km});
        adj[v].push_back({u, km});
        return true;
    }

    int find(const string& name) const {
        string lower = toLower(name);
        auto it = nameToId.find(lower);
        return (it != nameToId.end()) ? it->second : -1;
    }

    string nameOf(int id) const {
        if (id >= 0 && id < (int)idToName.size()) return idToName[id];
        return "";
    }

    int count() const { return idToName.size(); }

    const vector<Edge>& neighbors(int id) const {
        return adj[id];
    }
};

struct Driver {
    int id;
    string name;
    string atLocation;
    double rating;
    bool available;
};

struct DijkstraResult {
    vector<double> dist;
    vector<int> parent;
};

DijkstraResult dijkstra(const CityGraph& graph, int src) {
    int n = graph.count();
    const double INF = 1e9;
    vector<double> dist(n, INF);
    vector<int> parent(n, -1);
    vector<bool> finalized(n, false);

    MinHeap pq;
    dist[src] = 0.0;
    pq.push(0.0, src);

    while (!pq.isEmpty()) {
        HeapEntry top = pq.pop();
        int u = top.value;
        double d = top.key;

        if (finalized[u]) continue; // Lazy deletion: skip stale entry
        finalized[u] = true;

        for (const auto& edge : graph.neighbors(u)) {
            int v = edge.to;
            double w = edge.km;
            if (!finalized[v] && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                parent[v] = u;
                pq.push(dist[v], v);
            }
        }
    }

    return {dist, parent};
}

vector<string> reconstructRoute(const CityGraph& graph, const vector<int>& parent, int startNode, int endNode) {
    vector<string> route;
    int curr = endNode;
    while (curr != -1) {
        route.push_back(graph.nameOf(curr));
        if (curr == startNode) break;
        curr = parent[curr];
    }
    reverse(route.begin(), route.end());
    if (route.empty() || route[0] != graph.nameOf(startNode)) {
        return {};
    }
    return route;
}

void setupSampleData(CityGraph& graph, vector<Driver>& drivers) {
    vector<string> locs = {
        "Andheri", "Bandra", "Dadar", "Kurla", "Powai",
        "Juhu", "Worli", "Colaba", "Borivali", "Ghatkopar"
    };
    for (const auto& l : locs) graph.addLocation(l);

    graph.addRoad("Andheri", "Juhu", 4);
    graph.addRoad("Andheri", "Bandra", 8);
    graph.addRoad("Andheri", "Powai", 7);
    graph.addRoad("Andheri", "Borivali", 12);
    graph.addRoad("Bandra", "Dadar", 6);
    graph.addRoad("Bandra", "Kurla", 5);
    graph.addRoad("Dadar", "Kurla", 7);
    graph.addRoad("Dadar", "Worli", 4);
    graph.addRoad("Dadar", "Colaba", 12);
    graph.addRoad("Worli", "Colaba", 9);
    graph.addRoad("Kurla", "Ghatkopar", 4);
    graph.addRoad("Powai", "Ghatkopar", 6);

    drivers = {
        {1, "Ramesh", "Bandra", 4.5, true},
        {2, "Suresh", "Kurla", 4.8, true},
        {3, "Imran", "Juhu", 4.2, true},
        {4, "Priya", "Dadar", 4.9, true},
        {5, "Karan", "Powai", 3.9, true},
        {6, "Neha", "Worli", 4.6, true}
    };
}

int main() {
    cout << "=========================================================\n";
    cout << " RideRoute: Ride-Sharing Nearest Driver Finder (C++ Ref)  \n";
    cout << " Prepared for: Kasak Mehra (Roll No. 7234, CE AIT Pune)  \n";
    cout << "=========================================================\n\n";

    CityGraph graph;
    vector<Driver> drivers;
    setupSampleData(graph, drivers);

    cout << "City Graph Initialized with " << graph.count() << " locations.\n";
    cout << "Active Drivers: " << drivers.size() << "\n\n";

    // Test T1: Nearest driver, pickup Andheri
    int andheri = graph.find("Andheri");
    DijkstraResult resAndheri = dijkstra(graph, andheri);

    cout << "[T1] Nearest Driver from Andheri:\n";
    MinHeap rankHeap;
    for (int i = 0; i < (int)drivers.size(); i++) {
        if (!drivers[i].available) continue;
        int locId = graph.find(drivers[i].atLocation);
        if (locId != -1 && resAndheri.dist[locId] < 1e8) {
            rankHeap.push(resAndheri.dist[locId], i);
        }
    }
    if (!rankHeap.isEmpty()) {
        HeapEntry best = rankHeap.pop();
        const Driver& d = drivers[best.value];
        cout << "  Driver: " << d.name << " (" << d.atLocation << ")\n";
        cout << "  Distance: " << fixed << setprecision(2) << best.key << " km\n";
        cout << "  ETA: " << (int)(best.key * 2) << " min\n\n";
    }

    return 0;
}
