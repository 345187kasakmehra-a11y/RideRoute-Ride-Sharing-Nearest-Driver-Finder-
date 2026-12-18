import { describe, it, assert, assertEqual, assertDeepEqual } from './harness.js';
import { MinHeap } from '../web/js/ds/minHeap.js';

describe('MinHeap Tests', () => {
  it('initializes empty', () => {
    const h = new MinHeap();
    assert(h.isEmpty(), 'Heap should be empty initially');
    assertEqual(h.size(), 0, 'Heap size should be 0');
    assertEqual(h.peek(), null, 'Peek on empty heap should return null');
    assertEqual(h.pop(), null, 'Pop on empty heap should return null');
  });

  it('pushes and pops single element', () => {
    const h = new MinHeap();
    h.push(10, 'A');
    assert(!h.isEmpty(), 'Heap should not be empty');
    assertEqual(h.size(), 1, 'Size should be 1');
    assertEqual(h.peek().key, 10, 'Peek key should be 10');
    assertEqual(h.peek().value, 'A', 'Peek value should be A');
    
    const popped = h.pop();
    assertEqual(popped.key, 10);
    assertEqual(popped.value, 'A');
    assert(h.isEmpty());
  });

  it('maintains min-heap property on multiple pushes', () => {
    const h = new MinHeap();
    const items = [15, 10, 20, 5, 8, 30, 2];
    for (const val of items) {
      h.push(val, `val-${val}`);
    }

    assertEqual(h.size(), items.length);
    assertEqual(h.peek().key, 2);

    const extracted = [];
    while (!h.isEmpty()) {
      extracted.push(h.pop().key);
    }

    assertDeepEqual(extracted, [2, 5, 8, 10, 15, 20, 30]);
  });

  it('breaks ties deterministically by insertion order', () => {
    const h = new MinHeap();
    h.push(5, 'first-5');
    h.push(5, 'second-5');
    h.push(3, 'min-3');
    h.push(5, 'third-5');

    assertEqual(h.pop().value, 'min-3');
    assertEqual(h.pop().value, 'first-5');
    assertEqual(h.pop().value, 'second-5');
    assertEqual(h.pop().value, 'third-5');
  });

  it('toArray returns valid array copy', () => {
    const h = new MinHeap();
    h.push(10, 'A');
    h.push(5, 'B');
    const arr = h.toArray();
    assertEqual(arr.length, 2);
    assertEqual(arr[0].key, 5);
  });
});
