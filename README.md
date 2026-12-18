# RideRoute-Ride-Sharing-Nearest-Driver-Finder-
RideRoute is an interactive ride-sharing and driver-finding system that models a city's road network as a weighted graph. The application helps users find the nearest available drivers, compare drivers based on distance and ratings, calculate optimal routes, and book rides.It uses a custom-built Binary Min-Heap and Dijkstra's Shortest Path Algorithm to efficiently determine the best driver and shortest travel routes. The project also provides an interactive visual dashboard to understand how graph algorithms and data structures work in real time.

Features

-> Interactive city map with locations and connecting roads

-> Find the nearest available driver based on minimum distance

-> Rank Top-K drivers using distance and rating-based scoring

-> Book rides between selected pickup and destination locations

-> Calculate shortest routes, estimated travel time, and fare

-> Visualize Dijkstra's Algorithm step by step

-> Interactive Binary Min-Heap visualizer (Array and Tree representation)

-> Dynamically add new locations, roads, and drivers

-> Live driver availability and ranking updates

-> Built-in test suite with 10 acceptance test cases

Graph Representation

Nodes: City locations (Andheri, Bandra, Dadar, Kurla, Powai, Juhu, Worli, Colaba, etc.)

Edges: Roads connecting different city locations

Weights: Distance between connected locations (in kilometres)

Implementation: Undirected weighted graph using an adjacency list with location lookup through a map.

Algorithms Used

-> Dijkstra's Shortest Path Algorithm – Finds the minimum-distance routes between locations using a Binary Min-Heap.

-> Binary Min-Heap – Efficiently manages and extracts the minimum-distance element during shortest-path calculation.

-> Nearest Driver Selection – Identifies the closest available driver based on minimum travel distance.

-> Top-K Driver Ranking – Ranks drivers using a composite score:

Score = Distance + (5 - Driver Rating)

-> Path Reconstruction – Uses parent pointers to reconstruct the shortest route between two locations.

Concepts Demonstrated

-> Graph representation using adjacency lists

-> Custom implementation of Binary Min-Heap using arrays

-> Dijkstra's Shortest Path Algorithm

-> Priority Queue operations (Insertion, Extraction, Sift-Up and Sift-Down)

-> STL containers and data structures (vector, map)

-> Lazy deletion in Dijkstra's Algorithm

-> Multi-criteria ranking using distance and driver ratings

-> Path reconstruction using parent arrays

-> Fare and ETA calculation

-> Interactive dashboard development using HTML, CSS, JavaScript and SVG

-> Step-by-step algorithm visualization and testing
