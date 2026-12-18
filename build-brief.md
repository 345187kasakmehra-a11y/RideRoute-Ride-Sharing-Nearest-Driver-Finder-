# BUILD BRIEF FOR ANTIGRAVITY
## RideRoute: Ride-Sharing Nearest Driver Finder
Project structure, data-structure specification and light-theme UI design for building the web version of the Graph + Min-Heap + Dijkstra mini project.

- **Prepared for**: Kasak Mehra, Roll No. 7234, Second Year Computer Engineering, Army Institute of Technology, Pune
- **Subject**: Data Structures mini project (Graphs, Priority Queue / Min-Heap, Dijkstra's algorithm)
- **Builds on**: `ride_sharing_driver_finder.cpp` (console program already written and tested)
- **Output**: A browser dashboard that shows the city graph, the heap and every Dijkstra step, in a calm light colour theme

---

### 1. What we are building
The existing C++ program finds the nearest available driver on a road network using a graph, a min-heap written from scratch, and Dijkstra's algorithm. It works, but it is text only. This project turns it into a visual web app so that the examiner can see the graph, the heap and the algorithm working, and so the project looks complete in a demo.

- **Keeps**: Same algorithms and formulas: Dijkstra with a binary min-heap, ranking by distance or by score, fare and ETA rules, the same sample map and the same ten test cases.
- **Adds**: Interactive SVG city map, ranked driver cards, ride summary, a heap inspector (array and tree), a Dijkstra table and a step-by-step player.
- **Does not use**: No UI framework, no database, no paid APIs, no map service. Everything runs offline in the browser.
- **Data structures**: `MinHeap` and `CityGraph` are written by hand in JavaScript, mirroring the C++ classes. A library priority queue is not allowed.

---

### 2. Architecture & File Structure
- `cpp/ride_sharing_driver_finder.cpp`: Reference C++ console program
- `web/index.html`: Main shell
- `web/css/`: `tokens.css`, `base.css`, `layout.css`, `components.css`
- `web/js/ds/`: `minHeap.js`, `cityGraph.js`
- `web/js/algo/`: `dijkstra.js`, `ranking.js`, `booking.js`
- `web/js/data/`: `sample.js`
- `web/js/ui/`: `controlPanel.js`, `mapView.js`, `driverCards.js`, `inspector.js`, `heapView.js`, `stepPlayer.js`, `modals.js`, `toast.js`
- `web/js/utils/`: `format.js`
- `web/js/store.js`, `web/js/main.js`
- `tests/`: `minHeap.test.js`, `dijkstra.test.js`, `ranking.test.js`, `acceptance.test.js`

---

### 3. Acceptance Tests (T1 - T10)
- **T1**: Nearest driver, pickup Andheri -> Imran (Juhu), 4.00 km, 8 min, route Juhu -> Andheri
- **T2**: Top-3, pickup Andheri -> 1. Imran 4.80; 2. Karan (Powai) 7.00 km, score 8.10; 3. Ramesh (Bandra) 8.00 km, score 8.50
- **T3**: Nearest driver, pickup Colaba -> Neha (Worli), 9.00 km, 18 min, route Worli -> Colaba
- **T4**: Book ride, Andheri to Colaba -> Driver Imran; trip Andheri -> Bandra -> Dadar -> Colaba, 26 km, 52 min, fare Rs. 342
- **T5**: Book ride, Bandra to Ghatkopar -> Driver Ramesh (0 km away); trip Bandra -> Kurla -> Ghatkopar, 9 km, fare Rs. 138
- **T6**: Pickup Ghatkopar; Suresh busy; add Vikram (rating 1.0) at Kurla -> Nearest by distance: Vikram 4.00 km. Top-3 by score: Karan 7.10, Vikram 8.00, Ramesh 9.50
- **T7**: All drivers busy, pickup Andheri -> Message: No available driver can reach this location.
- **T8**: Add isolated location Airport with driver Zed; pickup Andheri -> Zed ignored (unreachable); Imran returned
- **T9**: Unknown pickup name -> Message: Location not found.
- **T10**: Pickup equals destination when booking -> Booking rejected with an error.
