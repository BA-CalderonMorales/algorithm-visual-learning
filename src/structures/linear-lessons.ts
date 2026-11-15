import { lesson, example } from './lesson-builder.ts';
export const linearLessons = {
  'linked-list': lesson(
    'linked-list',
    'Linked Lists: Preserve the Chain',
    'Why does changing one reference change the whole list?',
    'A linked list stores order in references between nodes. You can change a known link without moving the other values, but finding that link may require a walk from the head. Separate the search from the update whenever you analyze an operation.',
    'Every retained node stays reachable from head, exactly once.',
    [
      [
        'Start with the representation',
        'Each singly linked node stores data and next. head points to the first node; tail, if maintained, points to the last. Empty means head = tail = None and size = 0. A nonempty tail has next = None.',
      ],
      [
        'Insert without losing the suffix',
        'Given predecessor A, save B = A.next. Set X.next = B, then A.next = X. If you overwrite A.next and then use it as the old suffix, you can make X point to itself. Prepending instead changes head.',
      ],
      [
        'Delete by bypassing',
        'Given prev and target, set prev.next = target.next. If target is head, advance head instead. If it is tail, move tail to prev. Removing the only node must clear both endpoints.',
      ],
      [
        'Reverse by saving the next move',
        'Keep prev = None and current = head. Save next = current.next before changing current.next to prev; then advance prev and current. When current is None, prev is the new head and the old head is the new tail.',
      ],
    ],
    [
      [
        'Cost, including discovery',
        'Access by index and search are O(n) worst case. Insert or bypass after a known predecessor is O(1). Tail-tracked append is O(1); deleting the tail of a singly linked list still needs its predecessor, generally O(n).',
      ],
      [
        'Singly versus doubly linked',
        'A doubly linked node also stores prev. Removing a known node is O(1) when both neighboring links and endpoints are updated. The extra references consume space and add invariants.',
      ],
      [
        'Space',
        'n nodes require Θ(n) storage. Iterative reversal uses Θ(1) auxiliary space; recursive reversal generally adds Θ(n) call-stack space.',
      ],
    ],
    'Equal data does not mean identical nodes. Check empty, one-node, head, middle, tail, and absent-target cases separately.',
    [
      example(
        'Insert before the suffix',
        'Insert X after A in A → B → C.',
        [
          [
            'Save B',
            'Read A.next before overwriting it. B is the entry to the suffix.',
            'head → A → B → C → None\n           saved = B',
          ],
          ['Attach X to B', 'X.next = B. The original chain remains intact.', 'head → A → B → C → None\n       X ↗'],
          ['Attach A to X', 'A.next = X. Increase size; tail remains C.', 'head → A → X → B → C → None'],
        ],
        'The update takes constant work once A is known. Searching for A can take linear time.',
      ),
      example(
        'Remove the only node',
        'head and tail both identify A; size is 1.',
        [
          ['Recognize the head case', 'head = A.next = None.', 'head → None\ntail → A → None'],
          [
            'Restore empty-list invariants',
            'Because the removed node was also tail, set tail = None and size = 0.',
            'head = None\ntail = None\nsize = 0',
          ],
        ],
        'Clearing only head leaves stale endpoint metadata.',
      ),
      example(
        'Reverse three nodes',
        'Before each iteration, prev is the reversed prefix and current starts the untouched suffix.',
        [
          [
            'Reverse A',
            'Save B, set A.next = None, advance prev to A and current to B.',
            'prev → A → None\ncurrent → B → C → None',
          ],
          ['Reverse B', 'Save C before setting B.next = A.', 'prev → B → A → None\ncurrent → C → None'],
          [
            'Reverse C',
            'Save None, set C.next = B; current becomes None. Set head = prev.',
            'head → C → B → A → None\n                 tail',
          ],
        ],
        'Each node is processed once: Θ(n) time and Θ(1) auxiliary space.',
      ),
    ],
    [
      [
        'Why save current.next before reversal?',
        'After overwriting current.next, the old successor may no longer be reachable through current. Save it so the walk can continue.',
      ],
      [
        'A singly linked list has a tail. Is remove-last O(1)?',
        'Generally no. You still need the predecessor to make it the new tail, requiring a scan unless that predecessor is already known.',
      ],
      [
        'What breaks if an interior deletion changes only a local target variable?',
        'The predecessor still points at the target. You must change the link stored in the predecessor.',
      ],
    ],
  ),
  stack: lesson(
    'stack',
    'Stacks: Last In, First Out',
    'Why must the most recent unfinished task be resolved first?',
    'A stack restricts updates to one end, the top. push adds there, pop removes there, and peek reads there. This discipline matches nested work: the innermost unfinished bracket or function call completes before its enclosing task.',
    'Only the top can be removed; the newest item leaves first.',
    [
      [
        'Define the contract',
        'push(x) adds x; pop() returns and removes the top; peek() reads it. Specify empty behavior before coding: raise an error or return an explicit absence result. Do not confuse an absence marker with valid data.',
      ],
      [
        'Choose a representation',
        'For an array, let top be the next free index: live items occupy [0, top). Push writes a[top] then increments top. Pop first checks top > 0, then decrements top and returns a[top]. For a linked stack, use head as top.',
      ],
      [
        'Explain nesting',
        'On an opening bracket, push its type. On a closing bracket, require a nonempty stack and matching top, then pop. At the end the stack must be empty. Matching counts alone cannot detect crossed nesting such as ([)].',
      ],
      [
        'Distinguish the stack from recursion',
        'Each recursive call preserves local state and a return location in a call frame. An explicit stack can model that unfinished work, but its entries must contain the state the algorithm will need later.',
      ],
    ],
    [
      [
        'Time',
        'A fixed-capacity array or head-linked stack supports push, pop, and peek in O(1). Dynamic-array push is amortized O(1); a resizing push can take O(n).',
      ],
      [
        'Space and capacity',
        'n live entries take Θ(n) storage. Fixed arrays can overflow when full; all representations can underflow when empty. These are separate cases.',
      ],
    ],
    'State your top convention. Mixing “last occupied index” with “next free index” creates off-by-one errors.',
    [
      example(
        'Trace push and pop',
        'Bottom is on the left; top is on the right. Start empty.',
        [
          ['Push 4, then 9', 'Each push adds to the top.', 'bottom [4, 9] top'],
          ['Pop', 'Return 9. It was the most recent push.', 'bottom [4] top\nreturned: 9'],
          ['Push 2, then peek', 'peek returns 2 without removing it.', 'bottom [4, 2] top\npeek: 2'],
        ],
        'LIFO determines removal order, regardless of the stored values.',
      ),
      example(
        'Reject crossed brackets',
        'Read ([)] from left to right.',
        [
          ['Read ( and [', 'Push both openings; [ is the newest unresolved opening.', 'bottom [(, [] top'],
          [
            'Read )',
            'The top is [, which requires ]. Reject immediately; do not search lower in the stack.',
            'incoming: )\nrequired: ]\nresult: mismatch',
          ],
        ],
        'Equal opening and closing counts are insufficient. Proper nesting is the invariant.',
      ),
    ],
    [
      ['Push A, push B, pop, push C, pop, pop. What leaves?', 'B, then C, then A. Each pop removes the current top.'],
      [
        'Why check empty before decrementing top?',
        'Otherwise the next-free convention produces index −1, which is invalid stack state even in languages that accept negative array indexes.',
      ],
      [
        'Is every dynamic-array push worst-case O(1)?',
        'No. A resize can copy n entries. The amortized cost over many pushes is O(1) per push.',
      ],
    ],
  ),
  queue: lesson(
    'queue',
    'Queues: First In, First Out',
    'How do we reuse array space without changing arrival order?',
    'A queue adds at the rear and removes at the front. FIFO preserves arrival order. A circular array reuses departed slots by wrapping indexes; a linked queue instead maintains both a head and a tail.',
    'The earliest enqueued item still present leaves next.',
    [
      [
        'Define both ends',
        'enqueue adds at the rear; dequeue returns and removes the front. A linked queue enqueues using tail.next and advances tail; it dequeues by advancing head. The first enqueue and final dequeue must update both endpoints.',
      ],
      [
        'Avoid shifting',
        'Removing index zero from an ordinary packed array shifts the suffix and costs O(n). A circular queue advances an index instead. The logical sequence can cross the end of the physical array.',
      ],
      [
        'Choose an unambiguous convention',
        'Here capacity = C, front is the next removal index, rear is the next insertion index, and count stores the number of live items. Empty means count = 0; full means count = C. Both states can have front = rear.',
      ],
      [
        'Wrap with modulo',
        'Enqueue: reject full, write a[rear], set rear = (rear + 1) mod C, increment count. Dequeue: reject empty, read a[front], clear the slot if needed, set front = (front + 1) mod C, decrement count.',
      ],
      [
        'Connect to tree traversal',
        'In breadth-first search, remove one node and enqueue its children. Earlier discovered nodes leave first. Freeze the queue length at the start of a level when computing one result per level.',
      ],
    ],
    [
      [
        'Time',
        'Fixed circular-array and head-and-tail linked queues support enqueue and dequeue in O(1). A dynamically resizing circular queue can have O(n) resizing operations and amortized O(1) updates.',
      ],
      [
        'Space',
        'The fixed array reserves Θ(C) slots. A linked queue stores Θ(n) nodes for n live entries. Priority queues use a different removal rule; FIFO does not select by value.',
      ],
    ],
    'Some textbooks reserve one empty slot instead of keeping count. That convention has usable capacity C−1. Do not combine its full test with this count-based design.',
    [
      example(
        'Wrap around without shifting',
        'Capacity 4. Start with front = rear = count = 0.',
        [
          [
            'Enqueue A, B, C',
            'Write at 0, 1, 2. rear becomes 3; count becomes 3.',
            'index   0   1   2   3\nslots  [A] [B] [C] [·]\nfront=0  rear=3  count=3',
          ],
          [
            'Dequeue twice',
            'Return A then B. front advances to 2. C is now the oldest.',
            'index   0   1   2   3\nslots  [·] [·] [C] [·]\nfront=2  rear=3  count=1',
          ],
          [
            'Enqueue D, E',
            'D uses slot 3. rear wraps to 0; E uses slot 0. The next insertion is slot 1.',
            'index   0   1   2   3\nslots  [E] [·] [C] [D]\nfront=2  rear=1  count=3',
          ],
          [
            'Read the logical queue',
            'Start at front and follow count positions modulo 4: indexes 2, 3, 0.',
            'front → C → D → E ← rear item',
          ],
        ],
        'The physical array order differs from FIFO order. No values were shifted.',
      ),
      example(
        'Empty and full can share indexes',
        'Capacity 3; front = rear = 0.',
        [
          ['Start empty', 'count = 0 distinguishes empty from full.', '[·] [·] [·]\nfront=0  rear=0  count=0'],
          [
            'Enqueue three items',
            'rear wraps back to 0. count = 3 means full; another enqueue must fail.',
            '[A] [B] [C]\nfront=0  rear=0  count=3',
          ],
        ],
        'front = rear alone cannot distinguish full from empty with all C slots usable.',
      ),
    ],
    [
      [
        'In the wraparound example, what are the next three dequeue results?',
        'C, D, E. Follow indexes 2, 3, 0, advancing front modulo 4.',
      ],
      [
        'A linked queue removes its only node. What changes?',
        'head becomes None, tail must also become None, and size becomes zero.',
      ],
      [
        'Why is removing the first Python-list element generally O(n)?',
        'The remaining references shift left. A circular buffer or collections.deque avoids that shift for queue endpoints.',
      ],
    ],
  ),
};
