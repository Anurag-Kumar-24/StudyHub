import type { CodingLanguage, CodingQuestion, CodingTopic, CodingDifficulty } from '../types';
import { generateRemainingQuestions } from './codingQuestionBank';

export const CODING_LANGUAGES: CodingLanguage[] = ['C', 'C++', 'Python', 'Java', 'JavaScript'];

export const CODING_DIFFICULTIES: CodingDifficulty[] = [
  'Beginner',
  'Easy',
  'Medium',
  'Hard',
  'Extreme',
];

export const CODING_TOPICS: CodingTopic[] = [
  'Variables and Data Types',
  'Operators',
  'Conditional Statements',
  'For Loops',
  'While Loops',
  'Do While Loops',
  'Break and Continue',
  'Arrays',
  'Strings',
  'Functions',
  'Pointers',
  'Recursion',
  'Data Structures',
];

export const CODING_QUESTIONS: CodingQuestion[] = [
  {
    id: 'q-temp-convert',
    title: 'Celsius to Fahrenheit Converter',
    difficulty: 'Beginner',
    topic: 'Variables and Data Types',
    description:
      'Read a temperature value in Celsius (integer or decimal) and output the equivalent temperature in Fahrenheit rounded to 2 decimal places using the formula F = (C * 9 / 5) + 32.',
    sampleInput: '25',
    sampleOutput: '77.00',
    constraints: ['-273.15 <= C <= 10000'],
    hints: [
      'Use floating-point division (9.0 / 5.0) rather than integer division.',
      'Format the output to exactly two decimal places.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const c = parseFloat(fs.readFileSync(0, 'utf8').trim());
const f = (c * 9) / 5 + 32;
console.log(f.toFixed(2));`,
      Python: `c = float(input().strip())
f = (c * 9.0 / 5.0) + 32.0
print(f"{f:.2f}")`,
      C: `#include <stdio.h>
int main() {
    double c;
    scanf("%lf", &c);
    double f = (c * 9.0 / 5.0) + 32.0;
    printf("%.2f\\n", f);
    return 0;
}`,
      'C++': `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    double c;
    cin >> c;
    double f = (c * 9.0 / 5.0) + 32.0;
    cout << fixed << setprecision(2) << f << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double c = sc.nextDouble();
        double f = (c * 9.0 / 5.0) + 32.0;
        System.out.printf("%.2f%n", f);
    }
}`,
    },
    testCases: [
      { input: '25', expectedOutput: '77.00' },
      { input: '0', expectedOutput: '32.00' },
      { input: '-40', expectedOutput: '-40.00', isHidden: true },
      { input: '37.5', expectedOutput: '99.50', isHidden: true },
    ],
  },
  {
    id: 'q-swap-bitwise',
    title: 'XOR Difference & Parity Check',
    difficulty: 'Beginner',
    topic: 'Operators',
    description:
      'Given two space-separated integers A and B, compute (A ^ B) and output the result followed by "EVEN" if the result is even or "ODD" if odd, separated by a space.',
    sampleInput: '10 6',
    sampleOutput: '12 EVEN',
    constraints: ['0 <= A, B <= 10^9'],
    hints: [
      'Use the bitwise XOR operator ^ to combine A and B.',
      'Check parity with (res % 2 === 0) or (res & 1) === 0.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const [a, b] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const x = a ^ b;
console.log(x + ' ' + (x % 2 === 0 ? 'EVEN' : 'ODD'));`,
      Python: `a, b = map(int, input().split())
x = a ^ b
print(f"{x} {'EVEN' if x % 2 == 0 else 'ODD'}")`,
      C: `#include <stdio.h>
int main() {
    long long a, b;
    scanf("%lld %lld", &a, &b);
    long long x = a ^ b;
    printf("%lld %s\\n", x, (x % 2 == 0) ? "EVEN" : "ODD");
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    long long x = a ^ b;
    cout << x << " " << (x % 2 == 0 ? "EVEN" : "ODD") << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong();
        long b = sc.nextLong();
        long x = a ^ b;
        System.out.println(x + " " + (x % 2 == 0 ? "EVEN" : "ODD"));
    }
}`,
    },
    testCases: [
      { input: '10 6', expectedOutput: '12 EVEN' },
      { input: '7 2', expectedOutput: '5 ODD' },
      { input: '15 15', expectedOutput: '0 EVEN', isHidden: true },
    ],
  },
  {
    id: 'q-grade-classifier',
    title: 'Academic Grade Classifier',
    difficulty: 'Beginner',
    topic: 'Conditional Statements',
    description:
      'Given an integer score S (0 to 100), print the letter grade: A+ (90-100), A (80-89), B (70-79), C (60-69), D (50-59), or F (below 50).',
    sampleInput: '84',
    sampleOutput: 'A',
    constraints: ['0 <= S <= 100'],
    hints: ['Check thresholds in descending order using if / else if / else.'],
    starterCode: {
      JavaScript: `const fs = require('fs');
const s = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);
if (s >= 90) console.log('A+');
else if (s >= 80) console.log('A');
else if (s >= 70) console.log('B');
else if (s >= 60) console.log('C');
else if (s >= 50) console.log('D');
else console.log('F');`,
      Python: `s = int(input().strip())
if s >= 90:
    print("A+")
elif s >= 80:
    print("A")
elif s >= 70:
    print("B")
elif s >= 60:
    print("C")
elif s >= 50:
    print("D")
else:
    print("F")`,
      C: `#include <stdio.h>
int main() {
    int s;
    scanf("%d", &s);
    if (s >= 90) printf("A+\\n");
    else if (s >= 80) printf("A\\n");
    else if (s >= 70) printf("B\\n");
    else if (s >= 60) printf("C\\n");
    else if (s >= 50) printf("D\\n");
    else printf("F\\n");
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
int main() {
    int s;
    cin >> s;
    if (s >= 90) cout << "A+" << endl;
    else if (s >= 80) cout << "A" << endl;
    else if (s >= 70) cout << "B" << endl;
    else if (s >= 60) cout << "C" << endl;
    else if (s >= 50) cout << "D" << endl;
    else cout << "F" << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int s = sc.nextInt();
        if (s >= 90) System.out.println("A+");
        else if (s >= 80) System.out.println("A");
        else if (s >= 70) System.out.println("B");
        else if (s >= 60) System.out.println("C");
        else if (s >= 50) System.out.println("D");
        else System.out.println("F");
    }
}`,
    },
    testCases: [
      { input: '84', expectedOutput: 'A' },
      { input: '95', expectedOutput: 'A+' },
      { input: '49', expectedOutput: 'F', isHidden: true },
      { input: '70', expectedOutput: 'B', isHidden: true },
    ],
  },
  {
    id: 'q-multiples-sum',
    title: 'Sum of Multiples of 3 or 5',
    difficulty: 'Easy',
    topic: 'For Loops',
    description:
      'Given a positive integer N, find the sum of all integers from 1 to N (inclusive) that are divisible by 3 or 5.',
    sampleInput: '10',
    sampleOutput: '33',
    constraints: ['1 <= N <= 100000'],
    hints: ['Iterate from 1 to N using a for loop and accumulate values where i % 3 == 0 or i % 5 == 0.'],
    starterCode: {
      JavaScript: `const fs = require('fs');
const n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);
let sum = 0;
for (let i = 1; i <= n; i++) {
  if (i % 3 === 0 || i % 5 === 0) sum += i;
}
console.log(sum);`,
      Python: `n = int(input().strip())
total = 0
for i in range(1, n + 1):
    if i % 3 == 0 or i % 5 == 0:
        total += i
print(total)`,
      C: `#include <stdio.h>
int main() {
    int n;
    scanf("%d", &n);
    long long sum = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 3 == 0 || i % 5 == 0) sum += i;
    }
    printf("%lld\\n", sum);
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long sum = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 3 == 0 || i % 5 == 0) sum += i;
    }
    cout << sum << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long sum = 0;
        for (int i = 1; i <= n; i++) {
            if (i % 3 == 0 || i % 5 == 0) sum += i;
        }
        System.out.println(sum);
    }
}`,
    },
    testCases: [
      { input: '10', expectedOutput: '33' },
      { input: '15', expectedOutput: '60' },
      { input: '2', expectedOutput: '0', isHidden: true },
      { input: '100', expectedOutput: '2418', isHidden: true },
    ],
  },
  {
    id: 'q-collatz-steps',
    title: 'Collatz Sequence Step Counter',
    difficulty: 'Easy',
    topic: 'While Loops',
    description:
      'Given a positive integer N, repeatedly apply the Collatz rule until N reaches 1: if N is even, N = N / 2; if N is odd, N = 3 * N + 1. Output the total number of steps taken.',
    sampleInput: '6',
    sampleOutput: '8',
    constraints: ['1 <= N <= 100000'],
    hints: ['Use a while (n > 1) loop and increment a step counter each iteration.'],
    starterCode: {
      JavaScript: `const fs = require('fs');
let n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);
let steps = 0;
while (n > 1) {
  n = n % 2 === 0 ? n / 2 : 3 * n + 1;
  steps++;
}
console.log(steps);`,
      Python: `n = int(input().strip())
steps = 0
while n > 1:
    if n % 2 == 0:
        n //= 2
    else:
        n = 3 * n + 1
    steps += 1
print(steps)`,
      C: `#include <stdio.h>
int main() {
    long long n;
    scanf("%lld", &n);
    int steps = 0;
    while (n > 1) {
        if (n % 2 == 0) n /= 2;
        else n = 3 * n + 1;
        steps++;
    }
    printf("%d\\n", steps);
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    int steps = 0;
    while (n > 1) {
        if (n % 2 == 0) n /= 2;
        else n = 3 * n + 1;
        steps++;
    }
    cout << steps << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        int steps = 0;
        while (n > 1) {
            if (n % 2 == 0) n /= 2;
            else n = 3 * n + 1;
            steps++;
        }
        System.out.println(steps);
    }
}`,
    },
    testCases: [
      { input: '6', expectedOutput: '8' },
      { input: '1', expectedOutput: '0' },
      { input: '27', expectedOutput: '111', isHidden: true },
    ],
  },
  {
    id: 'q-digital-root',
    title: 'Repeated Digit Sum (Digital Root)',
    difficulty: 'Easy',
    topic: 'Do While Loops',
    description:
      'Given a non-negative integer N, repeatedly replace N with the sum of its digits until N becomes a single-digit number (< 10). Output the final single digit.',
    sampleInput: '9875',
    sampleOutput: '2',
    constraints: ['0 <= N <= 10^12'],
    hints: [
      'A do-while loop guarantees at least one pass even if N is already a single digit.',
      'Extract digits with % 10 and divide by 10.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
let n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);
do {
  let sum = 0;
  let temp = n;
  do {
    sum += temp % 10;
    temp = Math.floor(temp / 10);
  } while (temp > 0);
  n = sum;
} while (n >= 10);
console.log(n);`,
      Python: `n = int(input().strip())
while True:
    s = 0
    temp = n
    while True:
        s += temp % 10
        temp //= 10
        if temp == 0:
            break
    n = s
    if n < 10:
        break
print(n)`,
      C: `#include <stdio.h>
int main() {
    long long n;
    scanf("%lld", &n);
    do {
        long long sum = 0, temp = n;
        do {
            sum += temp % 10;
            temp /= 10;
        } while (temp > 0);
        n = sum;
    } while (n >= 10);
    printf("%lld\\n", n);
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    do {
        long long sum = 0, temp = n;
        do {
            sum += temp % 10;
            temp /= 10;
        } while (temp > 0);
        n = sum;
    } while (n >= 10);
    cout << n << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        do {
            long sum = 0, temp = n;
            do {
                sum += temp % 10;
                temp /= 10;
            } while (temp > 0);
            n = sum;
        } while (n >= 10);
        System.out.println(n);
    }
}`,
    },
    testCases: [
      { input: '9875', expectedOutput: '2' },
      { input: '0', expectedOutput: '0' },
      { input: '99999', expectedOutput: '9', isHidden: true },
    ],
  },
  {
    id: 'q-stream-sentinel',
    title: 'Filtered Stream Sum Until Sentinel',
    difficulty: 'Easy',
    topic: 'Break and Continue',
    description:
      'Given a space-separated list of integers, sum only the positive numbers while skipping negatives (continue) and stopping immediately when -999 is encountered (break).',
    sampleInput: '10 -4 25 0 15 -999 100 50',
    sampleOutput: '50',
    constraints: ['Input contains at most 1000 integers and always includes -999 or ends cleanly.'],
    hints: [
      'Check for value === -999 first and break.',
      'If value <= 0, use continue to skip adding it.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const nums = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
let sum = 0;
for (let i = 0; i < nums.length; i++) {
  if (nums[i] === -999) break;
  if (nums[i] <= 0) continue;
  sum += nums[i];
}
console.log(sum);`,
      Python: `nums = list(map(int, input().split()))
total = 0
for x in nums:
    if x == -999:
        break
    if x <= 0:
        continue
    total += x
print(total)`,
      C: `#include <stdio.h>
int main() {
    int x, sum = 0;
    while (scanf("%d", &x) == 1) {
        if (x == -999) break;
        if (x <= 0) continue;
        sum += x;
    }
    printf("%d\\n", sum);
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
int main() {
    int x, sum = 0;
    while (cin >> x) {
        if (x == -999) break;
        if (x <= 0) continue;
        sum += x;
    }
    cout << sum << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int sum = 0;
        while (sc.hasNextInt()) {
            int x = sc.nextInt();
            if (x == -999) break;
            if (x <= 0) continue;
            sum += x;
        }
        System.out.println(sum);
    }
}`,
    },
    testCases: [
      { input: '10 -4 25 0 15 -999 100 50', expectedOutput: '50' },
      { input: '-999 10 20', expectedOutput: '0' },
      { input: '-1 -2 5 5 -999 9', expectedOutput: '10', isHidden: true },
    ],
  },
  {
    id: 'q-two-sum-indices',
    title: 'Two Sum Pair Finder',
    difficulty: 'Medium',
    topic: 'Arrays',
    description:
      'First line contains N and target T. Second line contains N space-separated integers. Print the 0-based indices (i j, with i < j) of the two numbers that add up to T.',
    sampleInput: '4 9\n2 7 11 15',
    sampleOutput: '0 1',
    constraints: ['2 <= N <= 10000', 'Exactly one valid pair exists.'],
    hints: [
      'A hash map stores each seen value and its index for O(N) lookup.',
      'Check if (T - nums[i]) already exists in the map.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const n = tokens[0];
const target = tokens[1];
const arr = tokens.slice(2, 2 + n);
const seen = new Map();
for (let i = 0; i < n; i++) {
  const need = target - arr[i];
  if (seen.has(need)) {
    console.log(seen.get(need) + ' ' + i);
    break;
  }
  seen.set(arr[i], i);
}`,
      Python: `n, target = map(int, input().split())
arr = list(map(int, input().split()))
seen = {}
for i, val in enumerate(arr):
    need = target - val
    if need in seen:
        print(seen[need], i)
        break
    seen[val] = i`,
      C: `#include <stdio.h>
int main() {
    int n, target;
    scanf("%d %d", &n, &target);
    int arr[10005];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (arr[i] + arr[j] == target) {
                printf("%d %d\\n", i, j);
                return 0;
            }
        }
    }
    return 0;
}`,
      'C++': `#include <iostream>
#include <unordered_map>
using namespace std;
int main() {
    int n, target;
    cin >> n >> target;
    unordered_map<int, int> seen;
    for (int i = 0; i < n; i++) {
        int val;
        cin >> val;
        if (seen.count(target - val)) {
            cout << seen[target - val] << " " << i << endl;
            return 0;
        }
        seen[val] = i;
    }
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int target = sc.nextInt();
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int val = sc.nextInt();
            if (seen.containsKey(target - val)) {
                System.out.println(seen.get(target - val) + " " + i);
                return;
            }
            seen.put(val, i);
        }
    }
}`,
    },
    testCases: [
      { input: '4 9\n2 7 11 15', expectedOutput: '0 1' },
      { input: '3 6\n3 2 4', expectedOutput: '1 2' },
      { input: '5 10\n1 4 8 6 3', expectedOutput: '1 3', isHidden: true },
    ],
  },
  {
    id: 'q-max-subarray',
    title: 'Maximum Subarray Sum (Kadane)',
    difficulty: 'Medium',
    topic: 'Arrays',
    description:
      'First line contains integer N. Second line contains N space-separated integers (can be negative). Find the contiguous non-empty subarray with the largest sum and output that sum.',
    sampleInput: '9\n-2 1 -3 4 -1 2 1 -5 4',
    sampleOutput: '6',
    constraints: ['1 <= N <= 100000', '-10^4 <= A[i] <= 10^4'],
    hints: [
      'Track currentSum = max(x, currentSum + x) as you scan left to right.',
      'Update bestSum = max(bestSum, currentSum) at every step.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const n = tokens[0];
let cur = tokens[1];
let best = tokens[1];
for (let i = 2; i <= n; i++) {
  cur = Math.max(tokens[i], cur + tokens[i]);
  best = Math.max(best, cur);
}
console.log(best);`,
      Python: `n = int(input().strip())
arr = list(map(int, input().split()))
cur = best = arr[0]
for x in arr[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
print(best)`,
      C: `#include <stdio.h>
int main() {
    int n;
    scanf("%d", &n);
    long long x, cur, best;
    scanf("%lld", &cur);
    best = cur;
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        cur = (x > cur + x) ? x : cur + x;
        if (cur > best) best = cur;
    }
    printf("%lld\\n", best);
    return 0;
}`,
      'C++': `#include <iostream>
#include <algorithm>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long x, cur, best;
    cin >> cur;
    best = cur;
    for (int i = 1; i < n; i++) {
        cin >> x;
        cur = max(x, cur + x);
        best = max(best, cur);
    }
    cout << best << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long cur = sc.nextLong();
        long best = cur;
        for (int i = 1; i < n; i++) {
            long x = sc.nextLong();
            cur = Math.max(x, cur + x);
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}`,
    },
    testCases: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6' },
      { input: '1\n-5', expectedOutput: '-5' },
      { input: '5\n5 4 -1 7 8', expectedOutput: '23', isHidden: true },
    ],
  },
  {
    id: 'q-anagram-check',
    title: 'Valid Anagram Check',
    difficulty: 'Easy',
    topic: 'Strings',
    description:
      'Given two lowercase strings S and T on separate lines, print "YES" if T is an anagram of S, otherwise print "NO".',
    sampleInput: 'listen\nsilent',
    sampleOutput: 'YES',
    constraints: ['1 <= |S|, |T| <= 100000', 'Strings contain lowercase English letters only.'],
    hints: [
      'If lengths differ, immediately output NO.',
      'Count frequency of each of the 26 characters.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const [s = '', t = ''] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (s.length !== t.length) {
  console.log('NO');
} else {
  const sortedS = s.split('').sort().join('');
  const sortedT = t.split('').sort().join('');
  console.log(sortedS === sortedT ? 'YES' : 'NO');
}`,
      Python: `s = input().strip()
t = input().strip()
print("YES" if sorted(s) == sorted(t) else "NO")`,
      C: `#include <stdio.h>
#include <string.h>
int main() {
    char s[100005], t[100005];
    scanf("%s %s", s, t);
    if (strlen(s) != strlen(t)) { printf("NO\\n"); return 0; }
    int freq[26] = {0};
    for (int i = 0; s[i]; i++) { freq[s[i]-'a']++; freq[t[i]-'a']--; }
    for (int i = 0; i < 26; i++) if (freq[i] != 0) { printf("NO\\n"); return 0; }
    printf("YES\\n");
    return 0;
}`,
      'C++': `#include <iostream>
#include <algorithm>
using namespace std;
int main() {
    string s, t;
    cin >> s >> t;
    sort(s.begin(), s.end());
    sort(t.begin(), t.end());
    cout << (s == t ? "YES" : "NO") << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char[] s = sc.next().toCharArray();
        char[] t = sc.next().toCharArray();
        Arrays.sort(s);
        Arrays.sort(t);
        System.out.println(Arrays.equals(s, t) ? "YES" : "NO");
    }
}`,
    },
    testCases: [
      { input: 'listen\nsilent', expectedOutput: 'YES' },
      { input: 'hello\nworld', expectedOutput: 'NO' },
      { input: 'anagram\nnagaram', expectedOutput: 'YES', isHidden: true },
    ],
  },
  {
    id: 'q-prime-count',
    title: 'Modular Prime Range Counter',
    difficulty: 'Medium',
    topic: 'Functions',
    description:
      'Write a helper function isPrime(x) and count how many prime numbers exist between L and R inclusive. Input contains two space-separated integers L and R.',
    sampleInput: '10 30',
    sampleOutput: '6',
    constraints: ['1 <= L <= R <= 100000'],
    hints: [
      'In isPrime(x), handle x < 2 as false, then check divisors up to sqrt(x).',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const [l, r] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
function isPrime(x) {
  if (x < 2) return false;
  for (let d = 2; d * d <= x; d++) {
    if (x % d === 0) return false;
  }
  return true;
}
let count = 0;
for (let i = l; i <= r; i++) if (isPrime(i)) count++;
console.log(count);`,
      Python: `def is_prime(x):
    if x < 2:
        return False
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return True

l, r = map(int, input().split())
print(sum(1 for i in range(l, r + 1) if is_prime(i)))`,
      C: `#include <stdio.h>
int isPrime(int x) {
    if (x < 2) return 0;
    for (int d = 2; d * d <= x; d++) if (x % d == 0) return 0;
    return 1;
}
int main() {
    int l, r, count = 0;
    scanf("%d %d", &l, &r);
    for (int i = l; i <= r; i++) if (isPrime(i)) count++;
    printf("%d\\n", count);
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
bool isPrime(int x) {
    if (x < 2) return false;
    for (int d = 2; d * d <= x; d++) if (x % d == 0) return false;
    return true;
}
int main() {
    int l, r, count = 0;
    cin >> l >> r;
    for (int i = l; i <= r; i++) if (isPrime(i)) count++;
    cout << count << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    static boolean isPrime(int x) {
        if (x < 2) return false;
        for (int d = 2; d * d <= x; d++) if (x % d == 0) return false;
        return true;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int l = sc.nextInt(), r = sc.nextInt(), count = 0;
        for (int i = l; i <= r; i++) if (isPrime(i)) count++;
        System.out.println(count);
    }
}`,
    },
    testCases: [
      { input: '10 30', expectedOutput: '6' },
      { input: '1 10', expectedOutput: '4' },
      { input: '50 60', expectedOutput: '2', isHidden: true },
    ],
  },
  {
    id: 'q-two-pointer-reverse',
    title: 'In-Place Pointer Array Partition',
    difficulty: 'Medium',
    topic: 'Pointers',
    description:
      'Given N followed by N integers, use left/right pointers to move all even numbers to the front while preserving relative parity grouping, or reverse the array using two pointers. Specifically: reverse the array in-place using two pointers (left & right) and print the space-separated result.',
    sampleInput: '5\n10 20 30 40 50',
    sampleOutput: '50 40 30 20 10',
    constraints: ['1 <= N <= 50000'],
    hints: [
      'Initialize left = 0 and right = N - 1.',
      'While left < right, swap elements at left and right, then increment left and decrement right.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const n = tokens[0];
const arr = tokens.slice(1, 1 + n);
let l = 0, r = n - 1;
while (l < r) {
  const tmp = arr[l];
  arr[l] = arr[r];
  arr[r] = tmp;
  l++;
  r--;
}
console.log(arr.join(' '));`,
      Python: `n = int(input().strip())
arr = list(map(int, input().split()))
l, r = 0, n - 1
while l < r:
    arr[l], arr[r] = arr[r], arr[l]
    l += 1
    r -= 1
print(" ".join(map(str, arr)))`,
      C: `#include <stdio.h>
void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int main() {
    int n, arr[50005];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    int *l = arr, *r = arr + n - 1;
    while (l < r) { swap(l, r); l++; r--; }
    for (int i = 0; i < n; i++) printf("%d%s", arr[i], i == n - 1 ? "\\n" : " ");
    return 0;
}`,
      'C++': `#include <iostream>
using namespace std;
int main() {
    int n, arr[50005];
    cin >> n;
    for (int i = 0; i < n; i++) cin >> arr[i];
    int *l = arr, *r = arr + n - 1;
    while (l < r) { swap(*l, *r); l++; r--; }
    for (int i = 0; i < n; i++) cout << arr[i] << (i == n - 1 ? "\\n" : " ");
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        int l = 0, r = n - 1;
        while (l < r) {
            int t = arr[l]; arr[l] = arr[r]; arr[r] = t;
            l++; r--;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(arr[i]).append(i == n - 1 ? "" : " ");
        System.out.println(sb.toString());
    }
}`,
    },
    testCases: [
      { input: '5\n10 20 30 40 50', expectedOutput: '50 40 30 20 10' },
      { input: '4\n1 2 3 4', expectedOutput: '4 3 2 1' },
      { input: '1\n99', expectedOutput: '99', isHidden: true },
    ],
  },
  {
    id: 'q-staircase-ways',
    title: 'Recursive Staircase Paths',
    difficulty: 'Hard',
    topic: 'Recursion',
    description:
      'You are climbing a staircase with N steps. Each time you can climb 1, 2, or 3 steps. Using recursion with memoization, compute the total distinct ways to reach the top.',
    sampleInput: '4',
    sampleOutput: '7',
    constraints: ['0 <= N <= 35'],
    hints: [
      'Base cases: ways(0) = 1, ways(1) = 1, ways(2) = 2.',
      'Memoize results to avoid exponential recomputation.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);
const memo = new Map();
function ways(k) {
  if (k < 0) return 0;
  if (k === 0) return 1;
  if (memo.has(k)) return memo.get(k);
  const ans = ways(k - 1) + ways(k - 2) + ways(k - 3);
  memo.set(k, ans);
  return ans;
}
console.log(ways(n));`,
      Python: `memo = {}
def ways(k):
    if k < 0:
        return 0
    if k == 0:
        return 1
    if k in memo:
        return memo[k]
    memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3)
    return memo[k]

n = int(input().strip())
print(ways(n))`,
      C: `#include <stdio.h>
long long memo[40];
long long ways(int k) {
    if (k < 0) return 0;
    if (k == 0) return 1;
    if (memo[k] != -1) return memo[k];
    return memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3);
}
int main() {
    int n;
    scanf("%d", &n);
    for (int i = 0; i <= n; i++) memo[i] = -1;
    printf("%lld\\n", ways(n));
    return 0;
}`,
      'C++': `#include <iostream>
#include <vector>
using namespace std;
vector<long long> memo(40, -1);
long long ways(int k) {
    if (k < 0) return 0;
    if (k == 0) return 1;
    if (memo[k] != -1) return memo[k];
    return memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3);
}
int main() {
    int n;
    cin >> n;
    cout << ways(n) << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    static long[] memo = new long[40];
    static long ways(int k) {
        if (k < 0) return 0;
        if (k == 0) return 1;
        if (memo[k] != -1) return memo[k];
        return memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Arrays.fill(memo, -1);
        System.out.println(ways(n));
    }
}`,
    },
    testCases: [
      { input: '4', expectedOutput: '7' },
      { input: '3', expectedOutput: '4' },
      { input: '10', expectedOutput: '274', isHidden: true },
    ],
  },
  {
    id: 'q-valid-brackets',
    title: 'Balanced Bracket Stack Validator',
    difficulty: 'Hard',
    topic: 'Data Structures',
    description:
      'Given a string consisting of characters (), {}, and [], determine if the brackets are balanced and properly nested using a stack. Print "VALID" or "INVALID".',
    sampleInput: '{[()]}',
    sampleOutput: 'VALID',
    constraints: ['1 <= |S| <= 100000'],
    hints: [
      'Push opening brackets onto a stack.',
      'On closing brackets, verify the top of the stack matches.',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const s = fs.readFileSync(0, 'utf8').trim();
const stack = [];
const pairs = { ')': '(', '}': '{', ']': '[' };
let valid = true;
for (let i = 0; i < s.length; i++) {
  const ch = s[i];
  if (ch === '(' || ch === '{' || ch === '[') {
    stack.push(ch);
  } else if (stack.pop() !== pairs[ch]) {
    valid = false;
    break;
  }
}
console.log(valid && stack.length === 0 ? 'VALID' : 'INVALID');`,
      Python: `s = input().strip()
stack = []
pairs = {')': '(', '}': '{', ']': '['}
valid = True
for ch in s:
    if ch in '({[':
        stack.append(ch)
    else:
        if not stack or stack.pop() != pairs.get(ch):
            valid = False
            break
print("VALID" if valid and not stack else "INVALID")`,
      C: `#include <stdio.h>
#include <string.h>
int main() {
    char s[100005], stack[100005];
    scanf("%s", s);
    int top = -1, valid = 1;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') stack[++top] = c;
        else {
            if (top < 0) { valid = 0; break; }
            char o = stack[top--];
            if ((c == ')' && o != '(') || (c == '}' && o != '{') || (c == ']' && o != '[')) { valid = 0; break; }
        }
    }
    printf("%s\\n", (valid && top == -1) ? "VALID" : "INVALID");
    return 0;
}`,
      'C++': `#include <iostream>
#include <stack>
using namespace std;
int main() {
    string s;
    cin >> s;
    stack<char> st;
    bool valid = true;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') st.push(c);
        else {
            if (st.empty()) { valid = false; break; }
            char o = st.top(); st.pop();
            if ((c == ')' && o != '(') || (c == '}' && o != '{') || (c == ']' && o != '[')) { valid = false; break; }
        }
    }
    cout << (valid && st.empty() ? "VALID" : "INVALID") << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        Deque<Character> st = new ArrayDeque<>();
        boolean valid = true;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') st.push(c);
            else {
                if (st.isEmpty()) { valid = false; break; }
                char o = st.pop();
                if ((c == ')' && o != '(') || (c == '}' && o != '{') || (c == ']' && o != '[')) { valid = false; break; }
            }
        }
        System.out.println(valid && st.isEmpty() ? "VALID" : "INVALID");
    }
}`,
    },
    testCases: [
      { input: '{[()]}', expectedOutput: 'VALID' },
      { input: '([)]', expectedOutput: 'INVALID' },
      { input: '((()))[]{}', expectedOutput: 'VALID', isHidden: true },
      { input: '(((', expectedOutput: 'INVALID', isHidden: true },
    ],
  },
  {
    id: 'q-edit-distance',
    title: 'Minimum Edit Distance (Levenshtein)',
    difficulty: 'Extreme',
    topic: 'Data Structures',
    description:
      'Given two words A and B on separate lines, find the minimum number of single-character operations (insert, delete, or replace) required to convert A into B.',
    sampleInput: 'kitten\nsitting',
    sampleOutput: '3',
    constraints: ['0 <= |A|, |B| <= 500'],
    hints: [
      'Use a 2D DP table dp[i][j] representing the edit distance between A[0..i-1] and B[0..j-1].',
      'Transition: if A[i-1] == B[j-1], dp[i][j] = dp[i-1][j-1]; else 1 + min(insert, delete, replace).',
    ],
    starterCode: {
      JavaScript: `const fs = require('fs');
const lines = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);
const a = lines[0] || '';
const b = lines[1] || '';
const m = a.length, n = b.length;
const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
for (let i = 0; i <= m; i++) dp[i][0] = i;
for (let j = 0; j <= n; j++) dp[0][j] = j;
for (let i = 1; i <= m; i++) {
  for (let j = 1; j <= n; j++) {
    if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
    else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  }
}
console.log(dp[m][n]);`,
      Python: `a = input().strip()
b = input().strip()
m, n = len(a), len(b)
dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(m + 1):
    dp[i][0] = i
for j in range(n + 1):
    dp[0][j] = j
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if a[i - 1] == b[j - 1]:
            dp[i][j] = dp[i - 1][j - 1]
        else:
            dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
print(dp[m][n])`,
      C: `#include <stdio.h>
#include <string.h>
int min3(int a, int b, int c) { int m = a < b ? a : b; return m < c ? m : c; }
int dp[505][505];
int main() {
    char a[505], b[505];
    scanf("%s %s", a, b);
    int m = strlen(a), n = strlen(b);
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i-1] == b[j-1]) dp[i][j] = dp[i-1][j-1];
            else dp[i][j] = 1 + min3(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
        }
    }
    printf("%d\\n", dp[m][n]);
    return 0;
}`,
      'C++': `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    string a, b;
    cin >> a >> b;
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i-1] == b[j-1]) dp[i][j] = dp[i-1][j-1];
            else dp[i][j] = 1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]});
        }
    }
    cout << dp[m][n] << endl;
    return 0;
}`,
      Java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j], Math.min(dp[i][j - 1], dp[i - 1][j - 1]));
            }
        }
        System.out.println(dp[m][n]);
    }
}`,
    },
    testCases: [
      { input: 'kitten\nsitting', expectedOutput: '3' },
      { input: 'intention\nexecution', expectedOutput: '5' },
      { input: 'study\nstudy', expectedOutput: '0', isHidden: true },
    ],
  },
  ...generateRemainingQuestions(),
];
