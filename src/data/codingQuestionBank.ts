import type { CodingDifficulty, CodingLanguage, CodingQuestion, CodingTestCase, CodingTopic } from '../types';

interface GeneratedBlueprint {
  id: string;
  title: string;
  difficulty: CodingDifficulty;
  topic: CodingTopic;
  description: string;
  constraints: string[];
  hints: string[];
  inputs: string[]; // First 2 visible, 3rd hidden
  solve: (input: string) => string;
  starterCode: Record<CodingLanguage, string>;
}

function buildQuestion(bp: GeneratedBlueprint): CodingQuestion {
  const outputs = bp.inputs.map((inp) => bp.solve(inp));
  const testCases: CodingTestCase[] = bp.inputs.map((inp, idx) => ({
    input: inp,
    expectedOutput: outputs[idx],
    ...(idx >= 2 ? { isHidden: true } : {}),
  }));
  return {
    id: bp.id,
    title: bp.title,
    difficulty: bp.difficulty,
    topic: bp.topic,
    description: bp.description,
    sampleInput: bp.inputs[0],
    sampleOutput: outputs[0],
    constraints: bp.constraints,
    hints: bp.hints,
    starterCode: bp.starterCode,
    testCases,
  };
}

// Deterministic pseudo-random helper for generating varied test cases
function seededSeq(seed: number, len: number, minV: number, maxV: number): number[] {
  const res: number[] = [];
  let s = (seed * 9301 + 49297) % 233280;
  for (let i = 0; i < len; i++) {
    s = (s * 9301 + 49297) % 233280;
    const val = minV + (s % (maxV - minV + 1));
    res.push(val);
  }
  return res;
}

function seededStr(seed: number, len: number, alphabet: string): string {
  let out = '';
  let s = (seed * 7919 + 104729) % 233280;
  for (let i = 0; i < len; i++) {
    s = (s * 9301 + 49297) % 233280;
    out += alphabet[s % alphabet.length];
  }
  return out;
}

// ============================================================================
// TIER 1: BEGINNER (197 generated + 3 base = 200)
// ============================================================================

const BEGINNER_LINEAR_THEMES = [
  'Thermal Probe Calibration', 'Courier Base Fare Estimator', 'Solar Panel Wattage Offset',
  'Battery Drain Projection', 'XP Level Points Formula', 'Kilometer Toll Calculator',
  'Audio Gain Amplifier', 'Server Bandwidth Billing', 'Water Tank Pressure Offset',
  'Student Lab Score Scaling', 'Warehouse Crate Weight', 'Fuel Efficiency Index',
  'Clock Drift Adjustment', 'Pixel Brightness Offset', 'Elevator Load Margin',
  'Drone Altitude Calibration', 'Packet Delay Estimator', 'Room Cooling Load',
  'Gym Calorie Multiplier', 'Ticket Service Fee', 'Printer Page Cost',
  'Sensor Voltage Converter', 'Library Fine Calculator', 'Parking Fee Formula',
  'Microcontroller Tick Scale',
];

function genBeginnerLinear(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const a = 2 + (i % 9);
    const b = 5 + ((i * 7) % 41);
    const x1 = 4 + (i % 15);
    const x2 = 12 + ((i * 3) % 25);
    const x3 = 30 + ((i * 5) % 40);
    const theme = BEGINNER_LINEAR_THEMES[i % BEGINNER_LINEAR_THEMES.length];
    list.push(
      buildQuestion({
        id: `q-beg-lin-${i + 1}`,
        title: `${theme} #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'Variables and Data Types',
        description: `Read an integer value X and compute the calibrated metric using the linear formula Y = ${a} * X + ${b}. Print the resulting integer Y.`,
        constraints: ['-10000 <= X <= 10000'],
        hints: [`Multiply X by ${a} and add ${b}.`],
        inputs: [`${x1}`, `${x2}`, `${x3}`],
        solve: (inp) => String(a * parseInt(inp.trim(), 10) + b),
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst x = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nconsole.log(${a} * x + ${b});`,
          Python: `x = int(input().strip())\nprint(${a} * x + ${b})`,
          C: `#include <stdio.h>\nint main() {\n    long long x;\n    scanf("%lld", &x);\n    printf("%lld\\n", ${a} * x + ${b});\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    long long x;\n    cin >> x;\n    cout << (${a} * x + ${b}) << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long x = sc.nextLong();\n        System.out.println(${a} * x + ${b});\n    }\n}`,
        },
      })
    );
  }
  return list;
}

const BEGINNER_OP_THEMES = [
  'Bitmask Parity Signal', 'Hardware Register Mask', 'Flags Combination Check',
  'Subnet Bitwise Verification', 'Signal XOR Checksum', 'Port Permission Mask',
  'Packet Header Bitwise Audit', 'ALU Register Evaluation', 'Encryption Seed Parity',
  'Binary Switch Diagnostic', 'Cache Tag Bitwise Delta', 'Bus Line Parity Test',
  'Control Register Combiner', 'Gate Logic Output Check', 'CRC Remainder Flag',
  'Memory Offset Bitwise Op', 'Interrupt Mask Check', 'GPIO Pin Combination',
  'Socket Flag Validator', 'Frame Sync Bitwise Test', 'Timer Flag Audit',
  'Channel Mask Evaluation', 'Status Word Parity', 'Codec Header Check',
  'Sensor Flag Bitwise Op',
];

function genBeginnerOperators(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const k = 2 + (i % 5);
    const useAnd = i % 2 === 0;
    const opDesc = useAnd ? '(A ^ B) + (A & B)' : '(A | B) - (A & B)';
    const a1 = 10 + i;
    const b1 = 6 + (i % 11);
    const a2 = 25 + i * 2;
    const b2 = 13 + (i % 9);
    const a3 = 42 + i;
    const b3 = 19 + (i % 7);
    const theme = BEGINNER_OP_THEMES[i % BEGINNER_OP_THEMES.length];
    list.push(
      buildQuestion({
        id: `q-beg-op-${i + 1}`,
        title: `${theme} #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'Operators',
        description: `Given two non-negative integers A and B, compute V = ${opDesc}. Print V followed by a space and "YES" if V is divisible by ${k}, otherwise "NO".`,
        constraints: ['0 <= A, B <= 100000'],
        hints: [`Evaluate ${opDesc} first, then check V % ${k} == 0.`],
        inputs: [`${a1} ${b1}`, `${a2} ${b2}`, `${a3} ${b3}`],
        solve: (inp) => {
          const [a, b] = inp.trim().split(/\s+/).map(Number);
          const v = useAnd ? (a ^ b) + (a & b) : (a | b) - (a & b);
          return `${v} ${v % k === 0 ? 'YES' : 'NO'}`;
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst [a, b] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst v = ${useAnd ? '(a ^ b) + (a & b)' : '(a | b) - (a & b)'};\nconsole.log(v + ' ' + (v % ${k} === 0 ? 'YES' : 'NO'));`,
          Python: `a, b = map(int, input().split())\nv = ${useAnd ? '(a ^ b) + (a & b)' : '(a | b) - (a & b)'}\nprint(f"{v} {'YES' if v % ${k} == 0 else 'NO'}")`,
          C: `#include <stdio.h>\nint main() {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    int v = ${useAnd ? '(a ^ b) + (a & b)' : '(a | b) - (a & b)'};\n    printf("%d %s\\n", v, (v % ${k} == 0) ? "YES" : "NO");\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int a, b;\n    cin >> a >> b;\n    int v = ${useAnd ? '(a ^ b) + (a & b)' : '(a | b) - (a & b)'};\n    cout << v << " " << (v % ${k} == 0 ? "YES" : "NO") << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int v = ${useAnd ? '(a ^ b) + (a & b)' : '(a | b) - (a & b)'};\n        System.out.println(v + " " + (v % ${k} == 0 ? "YES" : "NO"));\n    }\n}`,
        },
      })
    );
  }
  return list;
}

const BEGINNER_COND_THEMES = [
  'Air Quality Band Classifier', 'Battery Health Tier', 'Server CPU Alert Level',
  'Shipping Weight Bracket', 'Credit Tier Evaluation', 'Water Purity Level',
  'Latency SLA Classifier', 'Rainfall Alert Category', 'Wind Speed Tier',
  'Exam Performance Band', 'Storage Usage Alert', 'Traffic Density Level',
  'Noise Decibel Rating', 'Heart Rate Zone', 'Power Grid Load Band',
  'Memory Pressure Tier', 'Humidity Comfort Zone', 'UV Index Warning',
  'Speed Limit Bracket', 'Pressure Valve Alert', 'Disk Health Score',
  'Signal Strength Band', 'Attendance Risk Level', 'Thermal Alert Band',
  'Queue Depth Tier',
];

function genBeginnerConditionals(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const t1 = 25 + (i % 15);
    const t2 = t1 + 25 + (i % 10);
    const t3 = t2 + 20 + (i % 15);
    const theme = BEGINNER_COND_THEMES[i % BEGINNER_COND_THEMES.length];
    list.push(
      buildQuestion({
        id: `q-beg-cond-${i + 1}`,
        title: `${theme} #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'Conditional Statements',
        description: `Given an integer reading R, output "CRITICAL" if R >= ${t3}, "HIGH" if ${t2} <= R < ${t3}, "MODERATE" if ${t1} <= R < ${t2}, or "LOW" if R < ${t1}.`,
        constraints: ['0 <= R <= 1000'],
        hints: ['Check conditions from highest threshold downward using if / else if / else.'],
        inputs: [`${t3 + 5}`, `${t2 + 3}`, `${t1 - 4}`],
        solve: (inp) => {
          const r = parseInt(inp.trim(), 10);
          if (r >= t3) return 'CRITICAL';
          if (r >= t2) return 'HIGH';
          if (r >= t1) return 'MODERATE';
          return 'LOW';
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst r = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nif (r >= ${t3}) console.log('CRITICAL');\nelse if (r >= ${t2}) console.log('HIGH');\nelse if (r >= ${t1}) console.log('MODERATE');\nelse console.log('LOW');`,
          Python: `r = int(input().strip())\nif r >= ${t3}:\n    print("CRITICAL")\nelif r >= ${t2}:\n    print("HIGH")\nelif r >= ${t1}:\n    print("MODERATE")\nelse:\n    print("LOW")`,
          C: `#include <stdio.h>\nint main() {\n    int r;\n    scanf("%d", &r);\n    if (r >= ${t3}) printf("CRITICAL\\n");\n    else if (r >= ${t2}) printf("HIGH\\n");\n    else if (r >= ${t1}) printf("MODERATE\\n");\n    else printf("LOW\\n");\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int r;\n    cin >> r;\n    if (r >= ${t3}) cout << "CRITICAL" << endl;\n    else if (r >= ${t2}) cout << "HIGH" << endl;\n    else if (r >= ${t1}) cout << "MODERATE" << endl;\n    else cout << "LOW" << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        if (r >= ${t3}) System.out.println("CRITICAL");\n        else if (r >= ${t2}) System.out.println("HIGH");\n        else if (r >= ${t1}) System.out.println("MODERATE");\n        else System.out.println("LOW");\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genBeginnerForLoops(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const d1 = 2 + (i % 5);
    const d2 = d1 + 2 + (i % 4);
    const n1 = 15 + (i % 12);
    const n2 = 30 + (i % 20);
    const n3 = 50 + (i % 25);
    list.push(
      buildQuestion({
        id: `q-beg-for-${i + 1}`,
        title: `Filtered Divisible Range Sum (${d1} or ${d2}) #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'For Loops',
        description: `Given a positive integer N, compute the sum of all integers from 1 to N (inclusive) that are divisible by ${d1} or ${d2}.`,
        constraints: ['1 <= N <= 50000'],
        hints: [`Loop from 1 to N and add i if i % ${d1} == 0 or i % ${d2} == 0.`],
        inputs: [`${n1}`, `${n2}`, `${n3}`],
        solve: (inp) => {
          const n = parseInt(inp.trim(), 10);
          let s = 0;
          for (let x = 1; x <= n; x++) if (x % d1 === 0 || x % d2 === 0) s += x;
          return String(s);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nlet sum = 0;\nfor (let i = 1; i <= n; i++) {\n  if (i % ${d1} === 0 || i % ${d2} === 0) sum += i;\n}\nconsole.log(sum);`,
          Python: `n = int(input().strip())\ntotal = 0\nfor i in range(1, n + 1):\n    if i % ${d1} == 0 or i % ${d2} == 0:\n        total += i\nprint(total)`,
          C: `#include <stdio.h>\nint main() {\n    int n;\n    scanf("%d", &n);\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) {\n        if (i % ${d1} == 0 || i % ${d2} == 0) sum += i;\n    }\n    printf("%lld\\n", sum);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) {\n        if (i % ${d1} == 0 || i % ${d2} == 0) sum += i;\n    }\n    cout << sum << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long sum = 0;\n        for (int i = 1; i <= n; i++) {\n            if (i % ${d1} == 0 || i % ${d2} == 0) sum += i;\n        }\n        System.out.println(sum);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genBeginnerWhileLoops(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const minDigit = 1 + (i % 7);
    const v1 = 10489 + i * 137;
    const v2 = 90235 + i * 251;
    const v3 = 817263 + i * 97;
    list.push(
      buildQuestion({
        id: `q-beg-while-${i + 1}`,
        title: `Threshold Digit Counter (>= ${minDigit}) #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'While Loops',
        description: `Given a positive integer N, use a while loop to count how many digits of N are greater than or equal to ${minDigit}.`,
        constraints: ['1 <= N <= 10^12'],
        hints: ['Extract the last digit with N % 10, check the threshold, and divide N by 10.'],
        inputs: [`${v1}`, `${v2}`, `${v3}`],
        solve: (inp) => {
          let n = parseInt(inp.trim(), 10);
          let c = 0;
          while (n > 0) {
            if (n % 10 >= minDigit) c++;
            n = Math.floor(n / 10);
          }
          return String(c);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nlet n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nlet count = 0;\nwhile (n > 0) {\n  if (n % 10 >= ${minDigit}) count++;\n  n = Math.floor(n / 10);\n}\nconsole.log(count);`,
          Python: `n = int(input().strip())\ncount = 0\nwhile n > 0:\n    if n % 10 >= ${minDigit}:\n        count += 1\n    n //= 10\nprint(count)`,
          C: `#include <stdio.h>\nint main() {\n    long long n;\n    scanf("%lld", &n);\n    int count = 0;\n    while (n > 0) {\n        if (n % 10 >= ${minDigit}) count++;\n        n /= 10;\n    }\n    printf("%d\\n", count);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    long long n;\n    cin >> n;\n    int count = 0;\n    while (n > 0) {\n        if (n % 10 >= ${minDigit}) count++;\n        n /= 10;\n    }\n    cout << count << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        int count = 0;\n        while (n > 0) {\n            if (n % 10 >= ${minDigit}) count++;\n            n /= 10;\n        }\n        System.out.println(count);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genBeginnerDoWhile(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const addStep = 3 + (i % 7);
    const target = 50 + (i * 11) % 150;
    const x1 = 5 + (i % 10);
    const x2 = target + 4;
    const x3 = 1;
    list.push(
      buildQuestion({
        id: `q-beg-dowhile-${i + 1}`,
        title: `Do-While Target Reach Counter #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'Do While Loops',
        description: `Starting from integer X, perform at least one step where X increases by ${addStep} (using a do-while loop) until X >= ${target}. Output the number of steps performed.`,
        constraints: ['0 <= X <= 10000'],
        hints: ['A do-while loop always executes once before checking the stopping condition.'],
        inputs: [`${x1}`, `${x2}`, `${x3}`],
        solve: (inp) => {
          let x = parseInt(inp.trim(), 10);
          let steps = 0;
          do {
            x += addStep;
            steps++;
          } while (x < target);
          return String(steps);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nlet x = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nlet steps = 0;\ndo {\n  x += ${addStep};\n  steps++;\n} while (x < ${target});\nconsole.log(steps);`,
          Python: `x = int(input().strip())\nsteps = 0\nwhile True:\n    x += ${addStep}\n    steps += 1\n    if x >= ${target}:\n        break\nprint(steps)`,
          C: `#include <stdio.h>\nint main() {\n    int x;\n    scanf("%d", &x);\n    int steps = 0;\n    do {\n        x += ${addStep};\n        steps++;\n    } while (x < ${target});\n    printf("%d\\n", steps);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int x;\n    cin >> x;\n    int steps = 0;\n    do {\n        x += ${addStep};\n        steps++;\n    } while (x < ${target});\n    cout << steps << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x = sc.nextInt();\n        int steps = 0;\n        do {\n            x += ${addStep};\n            steps++;\n        } while (x < ${target});\n        System.out.println(steps);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genBeginnerBreakContinue(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const skipBelow = 5 + (i % 10);
    const stopCode = -(100 + i);
    const seq1 = [12, 3, 20, skipBelow - 1, 15, stopCode, 99].join(' ');
    const seq2 = [2, 4, stopCode, 50].join(' ');
    const seq3 = [skipBelow + 5, skipBelow, 1, skipBelow + 12, stopCode, 100].join(' ');
    list.push(
      buildQuestion({
        id: `q-beg-bc-${i + 1}`,
        title: `Sensor Stream Cutoff Filter #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'Break and Continue',
        description: `Read space-separated integers. Stop immediately when ${stopCode} is encountered (break), skip any reading strictly less than ${skipBelow} (continue), and print the sum of the remaining valid readings.`,
        constraints: ['Input contains at most 500 integers and ends with sentinel or EOF.'],
        hints: [`Check value == ${stopCode} first to break, then value < ${skipBelow} to continue.`],
        inputs: [seq1, seq2, seq3],
        solve: (inp) => {
          const nums = inp.trim().split(/\s+/).map(Number);
          let sum = 0;
          for (const x of nums) {
            if (x === stopCode) break;
            if (x < skipBelow) continue;
            sum += x;
          }
          return String(sum);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst nums = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nlet sum = 0;\nfor (let i = 0; i < nums.length; i++) {\n  if (nums[i] === ${stopCode}) break;\n  if (nums[i] < ${skipBelow}) continue;\n  sum += nums[i];\n}\nconsole.log(sum);`,
          Python: `nums = list(map(int, input().split()))\ntotal = 0\nfor x in nums:\n    if x == ${stopCode}:\n        break\n    if x < ${skipBelow}:\n        continue\n    total += x\nprint(total)`,
          C: `#include <stdio.h>\nint main() {\n    int x, sum = 0;\n    while (scanf("%d", &x) == 1) {\n        if (x == ${stopCode}) break;\n        if (x < ${skipBelow}) continue;\n        sum += x;\n    }\n    printf("%d\\n", sum);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int x, sum = 0;\n    while (cin >> x) {\n        if (x == ${stopCode}) break;\n        if (x < ${skipBelow}) continue;\n        sum += x;\n    }\n    cout << sum << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int sum = 0;\n        while (sc.hasNextInt()) {\n            int x = sc.nextInt();\n            if (x == ${stopCode}) break;\n            if (x < ${skipBelow}) continue;\n            sum += x;\n        }\n        System.out.println(sum);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genBeginnerArrays(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const low = 10 + (i % 15);
    const high = low + 25 + (i % 20);
    const a1 = seededSeq(100 + i, 6, 0, 70);
    const a2 = seededSeq(200 + i, 8, 0, 70);
    const a3 = seededSeq(300 + i, 5, 0, 70);
    list.push(
      buildQuestion({
        id: `q-beg-arr-${i + 1}`,
        title: `Array Interval Counter [${low}, ${high}] #${i + 1}`,
        difficulty: 'Beginner',
        topic: 'Arrays',
        description: `First line contains integer N. Second line contains N space-separated integers. Count how many elements lie inclusively between ${low} and ${high}.`,
        constraints: ['1 <= N <= 1000'],
        hints: [`Check if arr[i] >= ${low} && arr[i] <= ${high} inside a loop.`],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          let c = 0;
          for (let j = 1; j <= n; j++) if (toks[j] >= low && toks[j] <= high) c++;
          return String(c);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nlet count = 0;\nfor (let i = 1; i <= n; i++) {\n  if (toks[i] >= ${low} && toks[i] <= ${high}) count++;\n}\nconsole.log(count);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\ncount = 0\nfor x in arr:\n    if x >= ${low} and x <= ${high}:\n        count += 1\nprint(count)`,
          C: `#include <stdio.h>\nint main() {\n    int n, x, count = 0;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &x);\n        if (x >= ${low} && x <= ${high}) count++;\n    }\n    printf("%d\\n", count);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, x, count = 0;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        cin >> x;\n        if (x >= ${low} && x <= ${high}) count++;\n    }\n    cout << count << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), count = 0;\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (x >= ${low} && x <= ${high}) count++;\n        }\n        System.out.println(count);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

// ============================================================================
// TIER 2: EASY (195 generated + 5 base = 200)
// ============================================================================

function genEasyWeightedScore(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const w1 = 2 + (i % 5);
    const w2 = 3 + ((i * 2) % 4);
    const w3 = 1 + (i % 6);
    list.push(
      buildQuestion({
        id: `q-easy-score-${i + 1}`,
        title: `Clamped Performance Score #${i + 1}`,
        difficulty: 'Easy',
        topic: 'Variables and Data Types',
        description: `Given three integers A, B, and C, compute raw = ${w1}*A + ${w2}*B - ${w3}*C. Output max(0, raw) so the score never drops below 0.`,
        constraints: ['0 <= A, B, C <= 10000'],
        hints: ['Compute the weighted expression and clamp negative values to 0.'],
        inputs: [`${10 + i} ${5 + (i % 7)} ${8 + (i % 4)}`, `1 1 50`, `${20 + i} ${12 + (i % 9)} ${3}`],
        solve: (inp) => {
          const [a, b, c] = inp.trim().split(/\s+/).map(Number);
          return String(Math.max(0, w1 * a + w2 * b - w3 * c));
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst [a, b, c] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst raw = ${w1} * a + ${w2} * b - ${w3} * c;\nconsole.log(raw > 0 ? raw : 0);`,
          Python: `a, b, c = map(int, input().split())\nraw = ${w1} * a + ${w2} * b - ${w3} * c\nprint(max(0, raw))`,
          C: `#include <stdio.h>\nint main() {\n    long long a, b, c;\n    scanf("%lld %lld %lld", &a, &b, &c);\n    long long raw = ${w1} * a + ${w2} * b - ${w3} * c;\n    printf("%lld\\n", raw > 0 ? raw : 0);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    long long a, b, c;\n    cin >> a >> b >> c;\n    long long raw = ${w1} * a + ${w2} * b - ${w3} * c;\n    cout << (raw > 0 ? raw : 0) << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long a = sc.nextLong(), b = sc.nextLong(), c = sc.nextLong();\n        long raw = ${w1} * a + ${w2} * b - ${w3} * c;\n        System.out.println(Math.max(0, raw));\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genEasyBooleanRule(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const a = 3 + (i % 5);
    const b = 4 + ((i + 1) % 6);
    const c = 11 + (i % 9);
    const x1 = a * c;
    const x2 = a * b;
    const x3 = a * 2 + 1;
    list.push(
      buildQuestion({
        id: `q-easy-bool-${i + 1}`,
        title: `Schedule Rule Validator #${i + 1}`,
        difficulty: 'Easy',
        topic: 'Conditional Statements',
        description: `Given integer N, print "VALID" if ((N % ${a} == 0 && N % ${b} != 0) || N % ${c} == 0), otherwise print "INVALID".`,
        constraints: ['1 <= N <= 10^9'],
        hints: ['Combine && and || operators with parentheses carefully.'],
        inputs: [`${x1}`, `${x2}`, `${x3}`],
        solve: (inp) => {
          const n = parseInt(inp.trim(), 10);
          return (n % a === 0 && n % b !== 0) || n % c === 0 ? 'VALID' : 'INVALID';
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nconsole.log(((n % ${a} === 0 && n % ${b} !== 0) || n % ${c} === 0) ? 'VALID' : 'INVALID');`,
          Python: `n = int(input().strip())\nprint("VALID" if (n % ${a} == 0 and n % ${b} != 0) or n % ${c} == 0 else "INVALID")`,
          C: `#include <stdio.h>\nint main() {\n    long long n;\n    scanf("%lld", &n);\n    printf("%s\\n", ((n % ${a} == 0 && n % ${b} != 0) || n % ${c} == 0) ? "VALID" : "INVALID");\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    long long n;\n    cin >> n;\n    cout << (((n % ${a} == 0 && n % ${b} != 0) || n % ${c} == 0) ? "VALID" : "INVALID") << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        System.out.println(((n % ${a} == 0 && n % ${b} != 0) || n % ${c} == 0) ? "VALID" : "INVALID");\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genEasyModuloSeries(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const mul = 2 + (i % 7);
    const add = 1 + (i % 11);
    const mod = 13 + (i % 17);
    list.push(
      buildQuestion({
        id: `q-easy-series-${i + 1}`,
        title: `Modular Hash Series Sum #${i + 1}`,
        difficulty: 'Easy',
        topic: 'For Loops',
        description: `Given positive integer N, compute the sum for i from 1 to N of ((i * ${mul} + ${add}) % ${mod}).`,
        constraints: ['1 <= N <= 50000'],
        hints: [`Loop i from 1 to N and accumulate ((i * ${mul} + ${add}) % ${mod}).`],
        inputs: [`${10 + (i % 10)}`, `${25 + (i % 15)}`, `${5 + (i % 5)}`],
        solve: (inp) => {
          const n = parseInt(inp.trim(), 10);
          let s = 0;
          for (let k = 1; k <= n; k++) s += (k * mul + add) % mod;
          return String(s);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nlet sum = 0;\nfor (let i = 1; i <= n; i++) sum += (i * ${mul} + ${add}) % ${mod};\nconsole.log(sum);`,
          Python: `n = int(input().strip())\nsum_val = 0\nfor i in range(1, n + 1):\n    sum_val += (i * ${mul} + ${add}) % ${mod}\nprint(sum_val)`,
          C: `#include <stdio.h>\nint main() {\n    int n;\n    scanf("%d", &n);\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) sum += (i * ${mul} + ${add}) % ${mod};\n    printf("%lld\\n", sum);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) sum += (i * ${mul} + ${add}) % ${mod};\n    cout << sum << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long sum = 0;\n        for (int i = 1; i <= n; i++) sum += (i * ${mul} + ${add}) % ${mod};\n        System.out.println(sum);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genEasyReductionSteps(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const k = 2 + (i % 4);
    list.push(
      buildQuestion({
        id: `q-easy-reduce-${i + 1}`,
        title: `Base-${k} Reduction Step Counter #${i + 1}`,
        difficulty: 'Easy',
        topic: 'While Loops',
        description: `Given integer N >= 1, repeat until N == 1: if N is divisible by ${k}, divide N by ${k}; otherwise subtract 1 from N. Output total steps.`,
        constraints: ['1 <= N <= 100000'],
        hints: [`Use while (n > 1): check n % ${k} == 0 to divide, else n--.`],
        inputs: [`${15 + i * 3}`, `${1}`, `${40 + i * 5}`],
        solve: (inp) => {
          let n = parseInt(inp.trim(), 10);
          let steps = 0;
          while (n > 1) {
            if (n % k === 0) n = Math.floor(n / k);
            else n -= 1;
            steps++;
          }
          return String(steps);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nlet n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nlet steps = 0;\nwhile (n > 1) {\n  if (n % ${k} === 0) n = Math.floor(n / ${k});\n  else n--;\n  steps++;\n}\nconsole.log(steps);`,
          Python: `n = int(input().strip())\nsteps = 0\nwhile n > 1:\n    if n % ${k} == 0:\n        n //= ${k}\n    else:\n        n -= 1\n    steps += 1\nprint(steps)`,
          C: `#include <stdio.h>\nint main() {\n    int n, steps = 0;\n    scanf("%d", &n);\n    while (n > 1) {\n        if (n % ${k} == 0) n = (n - (n % ${k})) / ${k};\n        else n--;\n        steps++;\n    }\n    printf("%d\\n", steps);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, steps = 0;\n    cin >> n;\n    while (n > 1) {\n        if (n % ${k} == 0) n = (n - (n % ${k})) / ${k};\n        else n--;\n        steps++;\n    }\n    cout << steps << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), steps = 0;\n        while (n > 1) {\n            if (n % ${k} == 0) n = (n - (n % ${k})) / ${k};\n            else n--;\n            steps++;\n        }\n        System.out.println(steps);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genEasyArraySpread(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const scale = 1 + (i % 5);
    const a1 = seededSeq(400 + i, 6, -30, 60);
    const a2 = seededSeq(500 + i, 5, 10, 90);
    const a3 = [42];
    list.push(
      buildQuestion({
        id: `q-easy-spread-${i + 1}`,
        title: `Scaled Amplitude Spread #${i + 1}`,
        difficulty: 'Easy',
        topic: 'Arrays',
        description: `Given N followed by N integers, find (maxValue - minValue) * ${scale} across the array.`,
        constraints: ['1 <= N <= 10000'],
        hints: ['Track both minimum and maximum elements in a single pass.'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const arr = toks.slice(1, 1 + toks[0]);
          return String((Math.max(...arr) - Math.min(...arr)) * scale);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nlet mn = toks[1], mx = toks[1];\nfor (let i = 2; i <= n; i++) {\n  if (toks[i] < mn) mn = toks[i];\n  if (toks[i] > mx) mx = toks[i];\n}\nconsole.log((mx - mn) * ${scale});`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\nprint((max(arr) - min(arr)) * ${scale})`,
          C: `#include <stdio.h>\nint main() {\n    int n, x, mn, mx;\n    scanf("%d %d", &n, &mn);\n    mx = mn;\n    for (int i = 1; i < n; i++) {\n        scanf("%d", &x);\n        if (x < mn) mn = x;\n        if (x > mx) mx = x;\n    }\n    printf("%d\\n", (mx - mn) * ${scale});\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, x, mn, mx;\n    cin >> n >> mn;\n    mx = mn;\n    for (int i = 1; i < n; i++) {\n        cin >> x;\n        if (x < mn) mn = x;\n        if (x > mx) mx = x;\n    }\n    cout << (mx - mn) * ${scale} << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int mn = sc.nextInt(), mx = mn;\n        for (int i = 1; i < n; i++) {\n            int x = sc.nextInt();\n            if (x < mn) mn = x;\n            if (x > mx) mx = x;\n        }\n        System.out.println((mx - mn) * ${scale});\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genEasyStrings(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  const targets = ['a', 'e', 'i', 'o', 'u'];
  for (let i = 0; i < count; i++) {
    const ch1 = targets[i % targets.length];
    const ch2 = targets[(i + 2) % targets.length];
    const s1 = seededStr(600 + i, 10, 'abcdefghijklmno');
    const s2 = seededStr(700 + i, 14, 'aeioutvwxyz');
    const s3 = `${ch1}${ch2}zz${ch1}`;
    list.push(
      buildQuestion({
        id: `q-easy-str-${i + 1}`,
        title: `Target Character Frequency (${ch1}/${ch2}) #${i + 1}`,
        difficulty: 'Easy',
        topic: 'Strings',
        description: `Given a lowercase string S, count the total number of occurrences of '${ch1}' and '${ch2}' combined.`,
        constraints: ['1 <= |S| <= 10000'],
        hints: [`Iterate through each character and check ch == '${ch1}' || ch == '${ch2}'.`],
        inputs: [s1, s2, s3],
        solve: (inp) => {
          let c = 0;
          for (const ch of inp.trim()) if (ch === ch1 || ch === ch2) c++;
          return String(c);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nlet c = 0;\nfor (let i = 0; i < s.length; i++) {\n  if (s[i] === '${ch1}' || s[i] === '${ch2}') c++;\n}\nconsole.log(c);`,
          Python: `s = input().strip()\nc = 0\nfor ch in s:\n    if ch == '${ch1}' or ch == '${ch2}':\n        c += 1\nprint(c)`,
          C: `#include <stdio.h>\nint main() {\n    char s[10005];\n    scanf("%s", s);\n    int c = 0;\n    for (int i = 0; s[i]; i++) {\n        if (s[i] == '${ch1}' || s[i] == '${ch2}') c++;\n    }\n    printf("%d\\n", c);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    string s;\n    cin >> s;\n    int c = 0;\n    for (int i = 0; i < s.length(); i++) {\n        if (s[i] == '${ch1}' || s[i] == '${ch2}') c++;\n    }\n    cout << c << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int c = 0;\n        for (int i = 0; i < s.length(); i++) {\n            if (s.charAt(i) == '${ch1}' || s.charAt(i) == '${ch2}') c++;\n        }\n        System.out.println(c);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genEasyGcdFunction(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const mul = 1 + (i % 6);
    const offset = i % 10;
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const p1 = `${12 + i * 2} ${18 + i}`;
    const p2 = `${45 + i * 3} ${30 + i * 2}`;
    const p3 = `17 19`;
    list.push(
      buildQuestion({
        id: `q-easy-fn-${i + 1}`,
        title: `GCD Helper & Harmonic Scale #${i + 1}`,
        difficulty: 'Easy',
        topic: 'Functions',
        description: `Write a helper function gcd(a, b) using the Euclidean algorithm. Given two positive integers A and B, print gcd(A, B) * ${mul} + ${offset}.`,
        constraints: ['1 <= A, B <= 10^9'],
        hints: ['Euclidean GCD: while (b != 0) { t = a % b; a = b; b = t; }'],
        inputs: [p1, p2, p3],
        solve: (inp) => {
          const [a, b] = inp.trim().split(/\s+/).map(Number);
          return String(gcd(a, b) * mul + offset);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst [a, b] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nfunction gcd(x, y) {\n  while (y !== 0) { const t = x % y; x = y; y = t; }\n  return x;\n}\nconsole.log(gcd(a, b) * ${mul} + ${offset});`,
          Python: `def gcd(x, y):\n    while y != 0:\n        t = x % y\n        x = y\n        y = t\n    return x\n\na, b = map(int, input().split())\nprint(gcd(a, b) * ${mul} + ${offset})`,
          C: `#include <stdio.h>\nint gcd(int x, int y) {\n    while (y != 0) { int t = x % y; x = y; y = t; }\n    return x;\n}\nint main() {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    printf("%d\\n", gcd(a, b) * ${mul} + ${offset});\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint gcd(int x, int y) {\n    while (y != 0) { int t = x % y; x = y; y = t; }\n    return x;\n}\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << gcd(a, b) * ${mul} + ${offset} << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    static int gcd(int x, int y) {\n        while (y != 0) { int t = x % y; x = y; y = t; }\n        return x;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        System.out.println(gcd(a, b) * ${mul} + ${offset});\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genEasyTwoPointerMirror(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const k = 20 + (i % 35);
    const a1 = seededSeq(800 + i, 6, 1, 35);
    const a2 = seededSeq(900 + i, 7, 5, 45);
    const a3 = [k, 1, 2, k];
    list.push(
      buildQuestion({
        id: `q-easy-ptr-${i + 1}`,
        title: `Mirror Pointer Pair Counter #${i + 1}`,
        difficulty: 'Easy',
        topic: 'Pointers',
        description: `Given N followed by N integers, maintain left (0) and right (N-1) pointers moving inward while l < r. Count how many symmetric pairs (arr[l], arr[r]) have sum >= ${k}.`,
        constraints: ['1 <= N <= 10000'],
        hints: ['Increment l and decrement r after comparing arr[l] + arr[r] >= K.'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          let l = 0, r = n - 1, c = 0;
          while (l < r) {
            if (arr[l] + arr[r] >= k) c++;
            l++;
            r--;
          }
          return String(c);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst arr = toks.slice(1, 1 + n);\nlet l = 0, r = n - 1, c = 0;\nwhile (l < r) {\n  if (arr[l] + arr[r] >= ${k}) c++;\n  l++; r--;\n}\nconsole.log(c);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\nl = 0\nr = n - 1\nc = 0\nwhile l < r:\n    if arr[l] + arr[r] >= ${k}:\n        c += 1\n    l += 1\n    r -= 1\nprint(c)`,
          C: `#include <stdio.h>\nint main() {\n    int n, arr[10005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    int l = 0, r = n - 1, c = 0;\n    while (l < r) {\n        if (arr[l] + arr[r] >= ${k}) c++;\n        l++; r--;\n    }\n    printf("%d\\n", c);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, arr[10005];\n    cin >> n;\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    int l = 0, r = n - 1, c = 0;\n    while (l < r) {\n        if (arr[l] + arr[r] >= ${k}) c++;\n        l++; r--;\n    }\n    cout << c << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int l = 0, r = n - 1, c = 0;\n        while (l < r) {\n            if (arr[l] + arr[r] >= ${k}) c++;\n            l++; r--;\n        }\n        System.out.println(c);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

// ============================================================================
// TIER 3: MEDIUM (196 generated + 4 base = 200)
// ============================================================================

function genMediumSlidingWindow(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const k = 2 + (i % 4);
    const a1 = seededSeq(1000 + i, 8, -10, 25);
    const a2 = seededSeq(1100 + i, 10, 1, 30);
    const a3 = seededSeq(1200 + i, k + 2, -5, 15);
    list.push(
      buildQuestion({
        id: `q-med-win-${i + 1}`,
        title: `Sliding Window Max Sum (K=${k}) #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Arrays',
        description: `Given N followed by N integers, find the maximum possible sum of any contiguous subarray of length exactly ${k}.`,
        constraints: [`${k} <= N <= 50000`],
        hints: [`Maintain a running window sum of ${k} elements and slide by adding arr[i] and removing arr[i - ${k}].`],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          let win = 0;
          for (let j = 0; j < k; j++) win += arr[j];
          let best = win;
          for (let j = k; j < n; j++) {
            win += arr[j] - arr[j - k];
            if (win > best) best = win;
          }
          return String(best);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst arr = toks.slice(1, 1 + n);\nlet win = 0;\nfor (let i = 0; i < ${k}; i++) win += arr[i];\nlet best = win;\nfor (let i = ${k}; i < n; i++) {\n  win += arr[i] - arr[i - ${k}];\n  if (win > best) best = win;\n}\nconsole.log(best);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\nwin = 0\nfor i in range(${k}):\n    win += arr[i]\nbest = win\nfor i in range(${k}, n):\n    win += arr[i] - arr[i - ${k}]\n    if win > best:\n        best = win\nprint(best)`,
          C: `#include <stdio.h>\nint main() {\n    int n, arr[50005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    long long win = 0;\n    for (int i = 0; i < ${k}; i++) win += arr[i];\n    long long best = win;\n    for (int i = ${k}; i < n; i++) {\n        win += arr[i] - arr[i - ${k}];\n        if (win > best) best = win;\n    }\n    printf("%lld\\n", best);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, arr[50005];\n    cin >> n;\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    long long win = 0;\n    for (int i = 0; i < ${k}; i++) win += arr[i];\n    long long best = win;\n    for (int i = ${k}; i < n; i++) {\n        win += arr[i] - arr[i - ${k}];\n        if (win > best) best = win;\n    }\n    cout << best << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        long win = 0;\n        for (int i = 0; i < ${k}; i++) win += arr[i];\n        long best = win;\n        for (int i = ${k}; i < n; i++) {\n            win += arr[i] - arr[i - ${k}];\n            if (win > best) best = win;\n        }\n        System.out.println(best);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genMediumHashPairs(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const target = 15 + (i % 20);
    const a1 = seededSeq(1300 + i, 8, 1, 18);
    const a2 = seededSeq(1400 + i, 10, 2, 20);
    const a3 = [target - 5, 5, 5, target - 5];
    list.push(
      buildQuestion({
        id: `q-med-map-${i + 1}`,
        title: `Pair Sum Frequency Counter (T=${target}) #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Data Structures',
        description: `Given N followed by N integers, count the total number of index pairs (i < j) such that arr[i] + arr[j] == ${target}.`,
        constraints: ['1 <= N <= 10000'],
        hints: ['Use a hash map storing frequencies of previously seen numbers and add freq[T - x].'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const freq = new Map<number, number>();
          let pairs = 0;
          for (let j = 1; j <= n; j++) {
            const x = toks[j];
            pairs += freq.get(target - x) ?? 0;
            freq.set(x, (freq.get(x) ?? 0) + 1);
          }
          return String(pairs);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst freq = new Map();\nlet pairs = 0;\nfor (let i = 1; i <= n; i++) {\n  const x = toks[i];\n  pairs += freq.get(${target} - x) || 0;\n  freq.set(x, (freq.get(x) || 0) + 1);\n}\nconsole.log(pairs);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\nfreq = {}\npairs = 0\nfor x in arr:\n    need = ${target} - x\n    if need in freq:\n        pairs += freq[need]\n    if x in freq:\n        freq[x] += 1\n    else:\n        freq[x] = 1\nprint(pairs)`,
          C: `#include <stdio.h>\nint main() {\n    int n, arr[10005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    int pairs = 0;\n    for (int i = 0; i < n; i++) {\n        for (int j = i + 1; j < n; j++) {\n            if (arr[i] + arr[j] == ${target}) pairs++;\n        }\n    }\n    printf("%d\\n", pairs);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    unordered_map<int, int> freq;\n    long long pairs = 0;\n    for (int i = 0; i < n; i++) {\n        int x;\n        cin >> x;\n        if (freq.count(${target} - x)) pairs += freq[${target} - x];\n        if (freq.count(x)) freq[x]++; else freq[x] = 1;\n    }\n    cout << pairs << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Map<Integer, Integer> freq = new HashMap<>();\n        long pairs = 0;\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            int need = ${target} - x;\n            if (freq.containsKey(need)) pairs += freq.get(need);\n            freq.put(x, (freq.containsKey(x) ? freq.get(x) : 0) + 1);\n        }\n        System.out.println(pairs);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genMediumStringReduce(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const alpha = ['abcd', 'abc', 'xyz', 'pqrs', 'mnop'][i % 5];
    const s1 = seededStr(1500 + i, 12, alpha);
    const s2 = seededStr(1600 + i, 14, alpha);
    const s3 = `${alpha[0]}${alpha[1]}${alpha[1]}${alpha[0]}`;
    list.push(
      buildQuestion({
        id: `q-med-strred-${i + 1}`,
        title: `Adjacent Pair String Reduction #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Strings',
        description: `Given a lowercase string S, repeatedly delete any two adjacent identical characters until no adjacent equal characters remain. Print the length of the final reduced string.`,
        constraints: ['1 <= |S| <= 50000'],
        hints: ['Use a stack: push each character unless it equals the top of the stack, in which case pop.'],
        inputs: [s1, s2, s3],
        solve: (inp) => {
          const st: string[] = [];
          for (const ch of inp.trim()) {
            if (st.length > 0 && st[st.length - 1] === ch) st.pop();
            else st.push(ch);
          }
          return String(st.length);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nconst st = [];\nfor (let i = 0; i < s.length; i++) {\n  if (st.length > 0 && st[st.length - 1] === s[i]) st.pop();\n  else st.push(s[i]);\n}\nconsole.log(st.length);`,
          Python: `s = input().strip()\nst = []\nfor ch in s:\n    if len(st) > 0 and st[-1] == ch:\n        st.pop()\n    else:\n        st.append(ch)\nprint(len(st))`,
          C: `#include <stdio.h>\nint main() {\n    char s[50005], st[50005];\n    scanf("%s", s);\n    int top = -1;\n    for (int i = 0; s[i]; i++) {\n        if (top >= 0 && st[top] == s[i]) top--;\n        else st[++top] = s[i];\n    }\n    printf("%d\\n", top + 1);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <stack>\nusing namespace std;\nint main() {\n    string s;\n    cin >> s;\n    stack<char> st;\n    for (char c : s) {\n        if (!st.empty() && st.top() == c) st.pop();\n        else st.push(c);\n    }\n    cout << st.size() << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        Deque<Character> st = new ArrayDeque<>();\n        for (char c : s.toCharArray()) {\n            if (!st.isEmpty() && st.peek() == c) st.pop();\n            else st.push(c);\n        }\n        System.out.println(st.size());\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genMediumDivisorFn(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const modeSum = i % 2 === 0;
    const divCount = (x: number) => {
      let ans = 0;
      for (let d = 1; d * d <= x; d++) {
        if (x % d === 0) ans += d * d === x ? (modeSum ? d : 1) : (modeSum ? d + x / d : 2);
      }
      return ans;
    };
    const l1 = 4 + (i % 10), r1 = l1 + 8 + (i % 6);
    const l2 = 15 + (i % 12), r2 = l2 + 10;
    const l3 = 1, r3 = 6;
    list.push(
      buildQuestion({
        id: `q-med-divfn-${i + 1}`,
        title: `${modeSum ? 'Divisor Sum' : 'Divisor Count'} Range Aggregator #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Functions',
        description: `Write a helper function that computes the ${modeSum ? 'sum' : 'count'} of positive divisors of X. Given L and R, return the total across all integers from L to R inclusive.`,
        constraints: ['1 <= L <= R <= 1000'],
        hints: ['Iterate divisors d from 1 to sqrt(x) and pair d with x / d.'],
        inputs: [`${l1} ${r1}`, `${l2} ${r2}`, `${l3} ${r3}`],
        solve: (inp) => {
          const [l, r] = inp.trim().split(/\s+/).map(Number);
          let tot = 0;
          for (let x = l; x <= r; x++) tot += divCount(x);
          return String(tot);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst [l, r] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nfunction calc(x) {\n  let ans = 0;\n  for (let d = 1; d * d <= x; d++) {\n    if (x % d === 0) {\n      ans += ${modeSum ? 'd' : '1'};\n      if (d * d !== x) ans += ${modeSum ? 'x / d' : '1'};\n    }\n  }\n  return ans;\n}\nlet tot = 0;\nfor (let i = l; i <= r; i++) tot += calc(i);\nconsole.log(tot);`,
          Python: `def calc(x):\n    ans = 0\n    d = 1\n    while d * d <= x:\n        if x % d == 0:\n            ans += ${modeSum ? 'd' : '1'}\n            if d * d != x:\n                ans += ${modeSum ? 'x // d' : '1'}\n        d += 1\n    return ans\n\nl, r = map(int, input().split())\ntot = 0\nfor i in range(l, r + 1):\n    tot += calc(i)\nprint(tot)`,
          C: `#include <stdio.h>\nint calc(int x) {\n    int ans = 0;\n    for (int d = 1; d * d <= x; d++) {\n        if (x % d == 0) {\n            ans += ${modeSum ? 'd' : '1'};\n            if (d * d != x) ans += ${modeSum ? '(x - (x % d)) / d' : '1'};\n        }\n    }\n    return ans;\n}\nint main() {\n    int l, r, tot = 0;\n    scanf("%d %d", &l, &r);\n    for (int i = l; i <= r; i++) tot += calc(i);\n    printf("%d\\n", tot);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint calc(int x) {\n    int ans = 0;\n    for (int d = 1; d * d <= x; d++) {\n        if (x % d == 0) {\n            ans += ${modeSum ? 'd' : '1'};\n            if (d * d != x) ans += ${modeSum ? '(x - (x % d)) / d' : '1'};\n        }\n    }\n    return ans;\n}\nint main() {\n    int l, r, tot = 0;\n    cin >> l >> r;\n    for (int i = l; i <= r; i++) tot += calc(i);\n    cout << tot << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    static int calc(int x) {\n        int ans = 0;\n        for (int d = 1; d * d <= x; d++) {\n            if (x % d == 0) {\n                ans += ${modeSum ? 'd' : '1'};\n                if (d * d != x) ans += ${modeSum ? '(x - (x % d)) / d' : '1'};\n            }\n        }\n        return ans;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int l = sc.nextInt(), r = sc.nextInt(), tot = 0;\n        for (int i = l; i <= r; i++) tot += calc(i);\n        System.out.println(tot);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genMediumSortedTwoPtr(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const t = 25 + (i % 30);
    const a1 = seededSeq(1700 + i, 7, 1, 30).sort((a, b) => a - b);
    const a2 = seededSeq(1800 + i, 9, 2, 35).sort((a, b) => a - b);
    const a3 = [1, 2, 3, 4, 5];
    list.push(
      buildQuestion({
        id: `q-med-2ptr-${i + 1}`,
        title: `Sorted Two-Pointer Pair Count (<= ${t}) #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Pointers',
        description: `Given N and a sorted non-decreasing array of N integers, use two pointers to count the number of pairs (l < r) such that arr[l] + arr[r] <= ${t}.`,
        constraints: ['1 <= N <= 50000'],
        hints: ['If arr[l] + arr[r] <= T, all pairs (l, l+1..r) satisfy the bound, so add (r - l) and increment l.'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          let l = 0, r = n - 1, ans = 0;
          while (l < r) {
            if (arr[l] + arr[r] <= t) {
              ans += r - l;
              l++;
            } else {
              r--;
            }
          }
          return String(ans);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst arr = toks.slice(1, 1 + n);\nlet l = 0, r = n - 1, ans = 0;\nwhile (l < r) {\n  if (arr[l] + arr[r] <= ${t}) { ans += r - l; l++; }\n  else r--;\n}\nconsole.log(ans);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\nl = 0\nr = n - 1\nans = 0\nwhile l < r:\n    if arr[l] + arr[r] <= ${t}:\n        ans += r - l\n        l += 1\n    else:\n        r -= 1\nprint(ans)`,
          C: `#include <stdio.h>\nint main() {\n    int n, arr[50005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    int l = 0, r = n - 1;\n    long long ans = 0;\n    while (l < r) {\n        if (arr[l] + arr[r] <= ${t}) { ans += r - l; l++; }\n        else r--;\n    }\n    printf("%lld\\n", ans);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, arr[50005];\n    cin >> n;\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    int l = 0, r = n - 1;\n    long long ans = 0;\n    while (l < r) {\n        if (arr[l] + arr[r] <= ${t}) { ans += r - l; l++; }\n        else r--;\n    }\n    cout << ans << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int l = 0, r = n - 1;\n        long ans = 0;\n        while (l < r) {\n            if (arr[l] + arr[r] <= ${t}) { ans += r - l; l++; }\n            else r--;\n        }\n        System.out.println(ans);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genMediumRecursionMemo(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const c1 = 1 + (i % 3);
    const c2 = 1 + ((i + 1) % 3);
    const baseAdd = i % 5;
    const MOD = 1000000007;
    const solveN = (n: number) => {
      const memo = new Array(Math.max(3, n + 1)).fill(-1);
      const f = (k: number): number => {
        if (k <= 0) return 1;
        if (k === 1) return 2;
        if (memo[k] !== -1) return memo[k];
        return (memo[k] = (c1 * f(k - 1) + c2 * f(k - 2) + baseAdd) % MOD);
      };
      return f(n);
    };
    list.push(
      buildQuestion({
        id: `q-med-rec-${i + 1}`,
        title: `Memoized Recurrence Sequence #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Recursion',
        description: `Define F(0) = 1, F(1) = 2, and F(n) = (${c1} * F(n-1) + ${c2} * F(n-2) + ${baseAdd}) % 1000000007 for n >= 2. Compute F(N) using recursion with memoization.`,
        constraints: ['0 <= N <= 35'],
        hints: ['Store computed F(k) values in a memo array so each subproblem is evaluated once.'],
        inputs: [`${6 + (i % 6)}`, `${14 + (i % 8)}`, `1`],
        solve: (inp) => String(solveN(parseInt(inp.trim(), 10))),
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst n = parseInt(fs.readFileSync(0, 'utf8').trim(), 10);\nconst memo = Array(40).fill(-1);\nfunction solve(k) {\n  if (k <= 0) return 1;\n  if (k === 1) return 2;\n  if (memo[k] !== -1) return memo[k];\n  memo[k] = (${c1} * solve(k - 1) + ${c2} * solve(k - 2) + ${baseAdd}) % 1000000007;\n  return memo[k];\n}\nconsole.log(solve(n));`,
          Python: `memo = [-1] * 40\ndef solve(k):\n    if k <= 0:\n        return 1\n    if k == 1:\n        return 2\n    if memo[k] != -1:\n        return memo[k]\n    memo[k] = (${c1} * solve(k - 1) + ${c2} * solve(k - 2) + ${baseAdd}) % 1000000007\n    return memo[k]\n\nn = int(input().strip())\nprint(solve(n))`,
          C: `#include <stdio.h>\nlong long memo[40];\nlong long solve(int k) {\n    if (k <= 0) return 1;\n    if (k == 1) return 2;\n    if (memo[k] != -1) return memo[k];\n    return memo[k] = (${c1} * solve(k - 1) + ${c2} * solve(k - 2) + ${baseAdd}) % 1000000007;\n}\nint main() {\n    int n;\n    scanf("%d", &n);\n    for (int i = 0; i < 40; i++) memo[i] = -1;\n    printf("%lld\\n", solve(n));\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<long long> memo(40, -1);\nlong long solve(int k) {\n    if (k <= 0) return 1;\n    if (k == 1) return 2;\n    if (memo[k] != -1) return memo[k];\n    return memo[k] = (${c1} * solve(k - 1) + ${c2} * solve(k - 2) + ${baseAdd}) % 1000000007;\n}\nint main() {\n    int n;\n    cin >> n;\n    cout << solve(n) << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    static long[] memo = new long[40];\n    static long solve(int k) {\n        if (k <= 0) return 1;\n        if (k == 1) return 2;\n        if (memo[k] != -1) return memo[k];\n        return memo[k] = (${c1} * solve(k - 1) + ${c2} * solve(k - 2) + ${baseAdd}) % 1000000007;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Arrays.fill(memo, -1);\n        System.out.println(solve(n));\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genMediumStackDepth(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  const samples = ['(()(()))', '()()((()))', '(((())))()', '(()())((()))'];
  for (let i = 0; i < count; i++) {
    const mult = 1 + (i % 7);
    const s1 = samples[i % samples.length];
    const s2 = samples[(i + 1) % samples.length];
    const s3 = '()()';
    list.push(
      buildQuestion({
        id: `q-med-depth-${i + 1}`,
        title: `Parentheses Nesting Score (x${mult}) #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Data Structures',
        description: `Given a valid balanced parentheses string S made of '(' and ')', compute (maximum nesting depth) * ${mult} + (total matched pairs).`,
        constraints: ['2 <= |S| <= 50000'],
        hints: ['Increment depth on "(" and decrement on ")"; track maxDepth and pair count.'],
        inputs: [s1, s2, s3],
        solve: (inp) => {
          let d = 0, mx = 0, pairs = 0;
          for (const ch of inp.trim()) {
            if (ch === '(') {
              d++;
              if (d > mx) mx = d;
            } else if (ch === ')') {
              d--;
              pairs++;
            }
          }
          return String(mx * mult + pairs);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nlet d = 0, mx = 0, pairs = 0;\nfor (let i = 0; i < s.length; i++) {\n  if (s[i] === '(') { d++; if (d > mx) mx = d; }\n  else if (s[i] === ')') { d--; pairs++; }\n}\nconsole.log(mx * ${mult} + pairs);`,
          Python: `s = input().strip()\nd = 0\nmx = 0\npairs = 0\nfor ch in s:\n    if ch == '(':\n        d += 1\n        if d > mx:\n            mx = d\n    elif ch == ')':\n        d -= 1\n        pairs += 1\nprint(mx * ${mult} + pairs)`,
          C: `#include <stdio.h>\nint main() {\n    char s[50005];\n    scanf("%s", s);\n    int d = 0, mx = 0, pairs = 0;\n    for (int i = 0; s[i]; i++) {\n        if (s[i] == '(') { d++; if (d > mx) mx = d; }\n        else if (s[i] == ')') { d--; pairs++; }\n    }\n    printf("%d\\n", mx * ${mult} + pairs);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    string s;\n    cin >> s;\n    int d = 0, mx = 0, pairs = 0;\n    for (int i = 0; i < s.length(); i++) {\n        if (s[i] == '(') { d++; if (d > mx) mx = d; }\n        else if (s[i] == ')') { d--; pairs++; }\n    }\n    cout << (mx * ${mult} + pairs) << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int d = 0, mx = 0, pairs = 0;\n        for (int i = 0; i < s.length(); i++) {\n            if (s.charAt(i) == '(') { d++; if (d > mx) mx = d; }\n            else if (s.charAt(i) == ')') { d--; pairs++; }\n        }\n        System.out.println(mx * ${mult} + pairs);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genMediumRotateChecksum(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const k = 1 + (i % 5);
    const a1 = seededSeq(1900 + i, 6, 1, 20);
    const a2 = seededSeq(2000 + i, 8, 1, 25);
    const a3 = [10, 20, 30];
    list.push(
      buildQuestion({
        id: `q-med-rot-${i + 1}`,
        title: `Cyclic Right Rotation Checksum (K=${k}) #${i + 1}`,
        difficulty: 'Medium',
        topic: 'Arrays',
        description: `Given N followed by N integers, rotate the array to the right by ${k} positions, then compute the 1-indexed weighted sum sum((i + 1) * rotated[i]).`,
        constraints: ['1 <= N <= 10000'],
        hints: [`Element at index i moves to (i + ${k}) % N after right rotation.`],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          const shift = k % n;
          let sum = 0;
          for (let j = 0; j < n; j++) {
            const newIdx = (j + shift) % n;
            sum += (newIdx + 1) * arr[j];
          }
          return String(sum);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst arr = toks.slice(1, 1 + n);\nconst shift = ${k} % n;\nlet sum = 0;\nfor (let i = 0; i < n; i++) sum += (((i + shift) % n) + 1) * arr[i];\nconsole.log(sum);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\nshift = ${k} % n\nsum_val = 0\nfor i in range(n):\n    sum_val += (((i + shift) % n) + 1) * arr[i]\nprint(sum_val)`,
          C: `#include <stdio.h>\nint main() {\n    int n, x;\n    scanf("%d", &n);\n    int shift = ${k} % n;\n    long long sum = 0;\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &x);\n        sum += (long long)(((i + shift) % n) + 1) * x;\n    }\n    printf("%lld\\n", sum);\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, x;\n    cin >> n;\n    int shift = ${k} % n;\n    long long sum = 0;\n    for (int i = 0; i < n; i++) {\n        cin >> x;\n        sum += (long long)(((i + shift) % n) + 1) * x;\n    }\n    cout << sum << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int shift = ${k} % n;\n        long sum = 0;\n        for (int i = 0; i < n; i++) {\n            long x = sc.nextLong();\n            sum += (((i + shift) % n) + 1) * x;\n        }\n        System.out.println(sum);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

// ============================================================================
// TIER 4: HARD (198 generated + 2 base = 200)
// ============================================================================

function genHardHouseRobber(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const gap = 1 + (i % 2); // gap 1 = non-adjacent, gap 2 = skip at least 2
    const a1 = seededSeq(2100 + i, 8, 2, 30);
    const a2 = seededSeq(2200 + i, 10, 5, 45);
    const a3 = [10, 20, 30, 40];
    list.push(
      buildQuestion({
        id: `q-hard-rob-${i + 1}`,
        title: `Cooldown Max Sum DP (Gap=${gap}) #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Recursion',
        description: `Given N non-negative integers, select a subset with maximum sum such that any two chosen elements are separated by at least ${gap} unchosen elements (index distance >= ${gap + 1}).`,
        constraints: ['1 <= N <= 50000'],
        hints: [`Recurrence: dp[i] = max(dp[i - 1], arr[i] + (i >= ${gap + 1} ? dp[i - ${gap + 1}] : 0)).`],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          const dp = Array(n).fill(0);
          for (let j = 0; j < n; j++) {
            const skip = j > 0 ? dp[j - 1] : 0;
            const take = arr[j] + (j >= gap + 1 ? dp[j - gap - 1] : 0);
            dp[j] = Math.max(skip, take);
          }
          return String(dp[n - 1]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst arr = toks.slice(1, 1 + n);\nconst dp = Array(n).fill(0);\nfor (let i = 0; i < n; i++) {\n  const skip = i > 0 ? dp[i - 1] : 0;\n  const take = arr[i] + (i >= ${gap + 1} ? dp[i - ${gap + 1}] : 0);\n  dp[i] = Math.max(skip, take);\n}\nconsole.log(dp[n - 1]);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\ndp = [0] * n\nfor i in range(n):\n    skip = 0\n    if i > 0:\n        skip = dp[i - 1]\n    take = arr[i]\n    if i >= ${gap + 1}:\n        take += dp[i - ${gap + 1}]\n    dp[i] = max(skip, take)\nprint(dp[n - 1])`,
          C: `#include <stdio.h>\nint main() {\n    int n;\n    long long arr[50005];\n    long long dp[50005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%lld", &arr[i]);\n    for (int i = 0; i < n; i++) {\n        long long skip = i > 0 ? dp[i - 1] : 0;\n        long long take = arr[i] + (i >= ${gap + 1} ? dp[i - ${gap + 1}] : 0);\n        dp[i] = skip > take ? skip : take;\n    }\n    printf("%lld\\n", dp[n - 1]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    vector<long long> arr(n);\n    vector<long long> dp(n, 0);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    for (int i = 0; i < n; i++) {\n        long long skip = i > 0 ? dp[i - 1] : 0;\n        long long take = arr[i] + (i >= ${gap + 1} ? dp[i - ${gap + 1}] : 0);\n        dp[i] = max(skip, take);\n    }\n    cout << dp[n - 1] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long[] arr = new long[n];\n        long[] dp = new long[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextLong();\n        for (int i = 0; i < n; i++) {\n            long skip = i > 0 ? dp[i - 1] : 0;\n            long take = arr[i] + (i >= ${gap + 1} ? dp[i - ${gap + 1}] : 0);\n            dp[i] = Math.max(skip, take);\n        }\n        System.out.println(dp[n - 1]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genHardSubsetCapacity(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const cap = 20 + (i % 25);
    const a1 = seededSeq(2300 + i, 6, 3, 18);
    const a2 = seededSeq(2400 + i, 8, 4, 22);
    const a3 = [cap + 5, 4, 7];
    list.push(
      buildQuestion({
        id: `q-hard-sub-${i + 1}`,
        title: `Bounded Subset Weight Packing (W=${cap}) #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Data Structures',
        description: `Given N item weights, determine the maximum total weight you can pack into a container of capacity ${cap} without exceeding ${cap} (each item can be used at most once).`,
        constraints: ['1 <= N <= 200', `1 <= W <= ${cap}`],
        hints: ['Use 1D boolean/integer DP iterating capacity w backwards from W down to weight[i].'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const dp = Array(cap + 1).fill(0);
          dp[0] = 1;
          for (let j = 1; j <= n; j++) {
            const wt = toks[j];
            for (let w = cap; w >= wt; w--) if (dp[w - wt]) dp[w] = 1;
          }
          for (let w = cap; w >= 0; w--) if (dp[w]) return String(w);
          return '0';
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst dp = Array(${cap + 1}).fill(0);\ndp[0] = 1;\nfor (let i = 1; i <= n; i++) {\n  const wt = toks[i];\n  for (let w = ${cap}; w >= wt; w--) if (dp[w - wt]) dp[w] = 1;\n}\nfor (let w = ${cap}; w >= 0; w--) if (dp[w]) { console.log(w); break; }`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\ndp = [0] * (${cap + 1})\ndp[0] = 1\nfor wt in arr:\n    for w in range(${cap}, wt - 1, -1):\n        if dp[w - wt] == 1:\n            dp[w] = 1\nans = 0\nfor w in range(${cap}, -1, -1):\n    if dp[w] == 1:\n        ans = w\n        break\nprint(ans)`,
          C: `#include <stdio.h>\nint main() {\n    int n, wt;\n    int dp[${cap + 5}] = {0};\n    dp[0] = 1;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &wt);\n        for (int w = ${cap}; w >= wt; w--) if (dp[w - wt]) dp[w] = 1;\n    }\n    for (int w = ${cap}; w >= 0; w--) if (dp[w]) { printf("%d\\n", w); return 0; }\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n, wt;\n    cin >> n;\n    vector<int> dp(${cap + 1}, 0);\n    dp[0] = 1;\n    for (int i = 0; i < n; i++) {\n        cin >> wt;\n        for (int w = ${cap}; w >= wt; w--) if (dp[w - wt]) dp[w] = 1;\n    }\n    for (int w = ${cap}; w >= 0; w--) if (dp[w]) { cout << w << endl; return 0; }\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] dp = new int[${cap + 1}];\n        dp[0] = 1;\n        for (int i = 0; i < n; i++) {\n            int wt = sc.nextInt();\n            for (int w = ${cap}; w >= wt; w--) if (dp[w - wt] == 1) dp[w] = 1;\n        }\n        for (int w = ${cap}; w >= 0; w--) if (dp[w] == 1) { System.out.println(w); return; }\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genHardLIS(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const nonDec = i % 2 === 1;
    const a1 = seededSeq(2500 + i, 9, 1, 40);
    const a2 = seededSeq(2600 + i, 11, -10, 50);
    const a3 = [5, 5, 5, 6];
    list.push(
      buildQuestion({
        id: `q-hard-lis-${i + 1}`,
        title: `${nonDec ? 'Longest Non-Decreasing' : 'Longest Increasing'} Subsequence #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Arrays',
        description: `Given N followed by N integers, find the length of the longest ${nonDec ? 'non-decreasing (<=)' : 'strictly increasing (<)'} subsequence.`,
        constraints: ['1 <= N <= 1000'],
        hints: ['dp[i] = 1 + max(dp[j]) over all j < i satisfying the ordering condition.'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          const dp = Array(n).fill(1);
          let best = 1;
          for (let x = 0; x < n; x++) {
            for (let y = 0; y < x; y++) {
              if (nonDec ? arr[y] <= arr[x] : arr[y] < arr[x]) {
                if (dp[y] + 1 > dp[x]) dp[x] = dp[y] + 1;
              }
            }
            if (dp[x] > best) best = dp[x];
          }
          return String(best);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst arr = toks.slice(1, 1 + n);\nconst dp = Array(n).fill(1);\nlet best = 1;\nfor (let i = 0; i < n; i++) {\n  for (let j = 0; j < i; j++) {\n    if (arr[j] ${nonDec ? '<=' : '<'} arr[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;\n  }\n  if (dp[i] > best) best = dp[i];\n}\nconsole.log(best);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\ndp = [1] * n\nbest = 1\nfor i in range(n):\n    for j in range(i):\n        if arr[j] ${nonDec ? '<=' : '<'} arr[i] and dp[j] + 1 > dp[i]:\n            dp[i] = dp[j] + 1\n    if dp[i] > best:\n        best = dp[i]\nprint(best)`,
          C: `#include <stdio.h>\nint main() {\n    int n;\n    int arr[1005];\n    int dp[1005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) { scanf("%d", &arr[i]); dp[i] = 1; }\n    int best = 1;\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < i; j++) {\n            if (arr[j] ${nonDec ? '<=' : '<'} arr[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;\n        }\n        if (dp[i] > best) best = dp[i];\n    }\n    printf("%d\\n", best);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    vector<int> arr(n);\n    vector<int> dp(n, 1);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    int best = 1;\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < i; j++) {\n            if (arr[j] ${nonDec ? '<=' : '<'} arr[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;\n        }\n        if (dp[i] > best) best = dp[i];\n    }\n    cout << best << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        int[] dp = new int[n];\n        for (int i = 0; i < n; i++) { arr[i] = sc.nextInt(); dp[i] = 1; }\n        int best = 1;\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < i; j++) {\n                if (arr[j] ${nonDec ? '<=' : '<'} arr[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;\n            }\n            if (dp[i] > best) best = dp[i];\n        }\n        System.out.println(best);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genHardCoinChange(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const target = 18 + (i % 30);
    const c1 = [1, 3, 4 + (i % 5)];
    const c2 = [2, 5, 7 + (i % 4)];
    const c3 = [4, 6];
    list.push(
      buildQuestion({
        id: `q-hard-coin-${i + 1}`,
        title: `Minimum Coin Change (T=${target}) #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Data Structures',
        description: `Given N followed by N coin denominations (infinite supply of each), compute the minimum number of coins required to make exact change for ${target}, or print -1 if impossible.`,
        constraints: ['1 <= N <= 50', `1 <= Target <= ${target}`],
        hints: ['Initialize dp[0] = 0 and dp[1..T] = INF, then relax dp[amt] = min(dp[amt], dp[amt - c] + 1).'],
        inputs: [`${c1.length}\n${c1.join(' ')}`, `${c2.length}\n${c2.join(' ')}`, `${c3.length}\n${c3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const coins = toks.slice(1, 1 + n);
          const INF = 1000000000;
          const dp = Array(target + 1).fill(INF);
          dp[0] = 0;
          for (let a = 1; a <= target; a++) {
            for (const c of coins) {
              if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
            }
          }
          return String(dp[target] >= INF ? -1 : dp[target]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst coins = toks.slice(1, 1 + n);\nconst INF = 1000000000;\nconst dp = Array(${target + 1}).fill(INF);\ndp[0] = 0;\nfor (let a = 1; a <= ${target}; a++) {\n  for (let i = 0; i < n; i++) {\n    const c = coins[i];\n    if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;\n  }\n}\nconsole.log(dp[${target}] >= INF ? -1 : dp[${target}]);`,
          Python: `n = int(input().strip())\ncoins = list(map(int, input().split()))\nINF = 1000000000\ndp = [INF] * (${target + 1})\ndp[0] = 0\nfor a in range(1, ${target + 1}):\n    for c in coins:\n        if c <= a and dp[a - c] + 1 < dp[a]:\n            dp[a] = dp[a - c] + 1\nprint(-1 if dp[${target}] >= INF else dp[${target}])`,
          C: `#include <stdio.h>\nint main() {\n    int n;\n    int coins[55];\n    int dp[${target + 5}];\n    int INF = 1000000000;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &coins[i]);\n    dp[0] = 0;\n    for (int a = 1; a <= ${target}; a++) {\n        dp[a] = INF;\n        for (int i = 0; i < n; i++) {\n            int c = coins[i];\n            if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;\n        }\n    }\n    printf("%d\\n", dp[${target}] >= INF ? -1 : dp[${target}]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    vector<int> coins(n);\n    for (int i = 0; i < n; i++) cin >> coins[i];\n    int INF = 1000000000;\n    vector<int> dp(${target + 1}, INF);\n    dp[0] = 0;\n    for (int a = 1; a <= ${target}; a++) {\n        for (int c : coins) {\n            if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;\n        }\n    }\n    cout << (dp[${target}] >= INF ? -1 : dp[${target}]) << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] coins = new int[n];\n        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();\n        int INF = 1000000000;\n        int[] dp = new int[${target + 1}];\n        Arrays.fill(dp, INF);\n        dp[0] = 0;\n        for (int a = 1; a <= ${target}; a++) {\n            for (int c : coins) {\n                if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;\n            }\n        }\n        System.out.println(dp[${target}] >= INF ? -1 : dp[${target}]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genHardBinarySearchCap(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const days = 2 + (i % 4);
    const a1 = seededSeq(2700 + i, 7, 3, 20);
    const a2 = seededSeq(2800 + i, 9, 5, 25);
    const a3 = [10, 10, 10, 10];
    list.push(
      buildQuestion({
        id: `q-hard-bs-${i + 1}`,
        title: `Minimum Capacity to Ship in ${days} Days #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Functions',
        description: `Given N package weights in order, find the minimum ship capacity required to ship all packages in order within ${days} days (each day carries contiguous packages up to capacity).`,
        constraints: ['1 <= N <= 10000'],
        hints: ['Binary search capacity between max(weights) and sum(weights).'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const w = toks.slice(1, 1 + n);
          let lo = Math.max(...w);
          let hi = w.reduce((a, b) => a + b, 0);
          const ok = (cap: number) => {
            let d = 1, cur = 0;
            for (const x of w) {
              if (cur + x > cap) { d++; cur = x; } else cur += x;
            }
            return d <= days;
          };
          while (lo < hi) {
            const mid = lo + Math.floor((hi - lo) / 2);
            if (ok(mid)) hi = mid;
            else lo = mid + 1;
          }
          return String(lo);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst w = toks.slice(1, 1 + n);\nlet lo = 0, hi = 0;\nfor (let i = 0; i < n; i++) { if (w[i] > lo) lo = w[i]; hi += w[i]; }\nfunction canShip(cap) {\n  let d = 1, cur = 0;\n  for (let i = 0; i < n; i++) {\n    if (cur + w[i] > cap) { d++; cur = w[i]; } else cur += w[i];\n  }\n  return d <= ${days};\n}\nwhile (lo < hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (canShip(mid)) hi = mid;\n  else lo = mid + 1;\n}\nconsole.log(lo);`,
          Python: `n = int(input().strip())\nw = list(map(int, input().split()))\nlo = max(w)\nhi = sum(w)\ndef can_ship(cap):\n    d = 1\n    cur = 0\n    for x in w:\n        if cur + x > cap:\n            d += 1\n            cur = x\n        else:\n            cur += x\n    return d <= ${days}\n\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if can_ship(mid):\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)`,
          C: `#include <stdio.h>\nint main() {\n    int n, lo = 0, hi = 0;\n    int w[10005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &w[i]);\n        if (w[i] > lo) lo = w[i];\n        hi += w[i];\n    }\n    while (lo < hi) {\n        int mid = lo + ((hi - lo) - ((hi - lo) % 2)) / 2;\n        int d = 1, cur = 0;\n        for (int i = 0; i < n; i++) {\n            if (cur + w[i] > mid) { d++; cur = w[i]; } else cur += w[i];\n        }\n        if (d <= ${days}) hi = mid; else lo = mid + 1;\n    }\n    printf("%d\\n", lo);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n, lo = 0, hi = 0;\n    cin >> n;\n    vector<int> w(n);\n    for (int i = 0; i < n; i++) {\n        cin >> w[i];\n        if (w[i] > lo) lo = w[i];\n        hi += w[i];\n    }\n    while (lo < hi) {\n        int mid = lo + ((hi - lo) - ((hi - lo) % 2)) / 2;\n        int d = 1, cur = 0;\n        for (int i = 0; i < n; i++) {\n            if (cur + w[i] > mid) { d++; cur = w[i]; } else cur += w[i];\n        }\n        if (d <= ${days}) hi = mid; else lo = mid + 1;\n    }\n    cout << lo << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), lo = 0, hi = 0;\n        int[] w = new int[n];\n        for (int i = 0; i < n; i++) {\n            w[i] = sc.nextInt();\n            if (w[i] > lo) lo = w[i];\n            hi += w[i];\n        }\n        while (lo < hi) {\n            int mid = lo + ((hi - lo) - ((hi - lo) % 2)) / 2;\n            int d = 1, cur = 0;\n            for (int i = 0; i < n; i++) {\n                if (cur + w[i] > mid) { d++; cur = w[i]; } else cur += w[i];\n            }\n            if (d <= ${days}) hi = mid; else lo = mid + 1;\n        }\n        System.out.println(lo);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genHardMinBracketRemove(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const mult = 1 + (i % 4);
    const s1 = seededStr(2900 + i, 10, '()');
    const s2 = seededStr(3000 + i, 14, '()');
    const s3 = '))((';
    list.push(
      buildQuestion({
        id: `q-hard-rem-${i + 1}`,
        title: `Minimum Bracket Deletions (Cost x${mult}) #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Data Structures',
        description: `Given a string S of '(' and ')', each deleted parenthesis costs ${mult}. Find the minimum total cost of deletions needed to make S balanced.`,
        constraints: ['1 <= |S| <= 50000'],
        hints: ['Count unmatched "(" (open) and unmatched ")" (close); answer is (open + close) * cost.'],
        inputs: [s1, s2, s3],
        solve: (inp) => {
          let open = 0, close = 0;
          for (const ch of inp.trim()) {
            if (ch === '(') open++;
            else if (open > 0) open--;
            else close++;
          }
          return String((open + close) * mult);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nlet open = 0, close = 0;\nfor (let i = 0; i < s.length; i++) {\n  if (s[i] === '(') open++;\n  else if (open > 0) open--;\n  else close++;\n}\nconsole.log((open + close) * ${mult});`,
          Python: `s = input().strip()\nopen_cnt = 0\nclose_cnt = 0\nfor ch in s:\n    if ch == '(':\n        open_cnt += 1\n    elif open_cnt > 0:\n        open_cnt -= 1\n    else:\n        close_cnt += 1\nprint((open_cnt + close_cnt) * ${mult})`,
          C: `#include <stdio.h>\nint main() {\n    char s[50005];\n    scanf("%s", s);\n    int open = 0, close = 0;\n    for (int i = 0; s[i]; i++) {\n        if (s[i] == '(') open++;\n        else if (open > 0) open--;\n        else close++;\n    }\n    printf("%d\\n", (open + close) * ${mult});\n    return 0;\n}`,
          'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    string s;\n    cin >> s;\n    int open = 0, close = 0;\n    for (int i = 0; i < s.length(); i++) {\n        if (s[i] == '(') open++;\n        else if (open > 0) open--;\n        else close++;\n    }\n    cout << (open + close) * ${mult} << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int open = 0, close = 0;\n        for (int i = 0; i < s.length(); i++) {\n            if (s.charAt(i) == '(') open++;\n            else if (open > 0) open--;\n            else close++;\n        }\n        System.out.println((open + close) * ${mult});\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genHardLCS(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const alpha = ['abcd', 'abcde', 'xyzab'][i % 3];
    const a1 = seededStr(3100 + i, 7, alpha);
    const b1 = seededStr(3200 + i, 8, alpha);
    const a2 = seededStr(3300 + i, 9, alpha);
    const b2 = seededStr(3400 + i, 9, alpha);
    const a3 = 'abcdef';
    const b3 = 'ace';
    list.push(
      buildQuestion({
        id: `q-hard-lcs-${i + 1}`,
        title: `Longest Common Subsequence #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Strings',
        description: `Given two lowercase strings A and B on separate lines, compute the length of their Longest Common Subsequence (LCS).`,
        constraints: ['1 <= |A|, |B| <= 300'],
        hints: ['Use 2D DP: if A[i-1] == B[j-1], dp[i][j] = 1 + dp[i-1][j-1]; else max(dp[i-1][j], dp[i][j-1]).'],
        inputs: [`${a1}\n${b1}`, `${a2}\n${b2}`, `${a3}\n${b3}`],
        solve: (inp) => {
          const [a, b] = inp.trim().split(/\r?\n/);
          const m = a.length, n = b.length;
          const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
          for (let r = 1; r <= m; r++) {
            for (let c = 1; c <= n; c++) {
              if (a[r - 1] === b[c - 1]) dp[r][c] = 1 + dp[r - 1][c - 1];
              else dp[r][c] = Math.max(dp[r - 1][c], dp[r][c - 1]);
            }
          }
          return String(dp[m][n]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst [a, b] = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);\nconst m = a.length, n = b.length;\nconst dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));\nfor (let i = 1; i <= m; i++) {\n  for (let j = 1; j <= n; j++) {\n    if (a[i - 1] === b[j - 1]) dp[i][j] = 1 + dp[i - 1][j - 1];\n    else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);\n  }\n}\nconsole.log(dp[m][n]);`,
          Python: `a = input().strip()\nb = input().strip()\nm, n = len(a), len(b)\ndp = [[0] * (n + 1) for _ in range(m + 1)]\nfor i in range(1, m + 1):\n    for j in range(1, n + 1):\n        if a[i - 1] == b[j - 1]:\n            dp[i][j] = 1 + dp[i - 1][j - 1]\n        else:\n            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\nprint(dp[m][n])`,
          C: `#include <stdio.h>\n#include <string.h>\nint dp[305][305];\nint main() {\n    char a[305], b[305];\n    scanf("%s %s", a, b);\n    int m = strlen(a), n = strlen(b);\n    for (int i = 0; i <= m; i++) dp[i][0] = 0;\n    for (int j = 0; j <= n; j++) dp[0][j] = 0;\n    for (int i = 1; i <= m; i++) {\n        for (int j = 1; j <= n; j++) {\n            if (a[i - 1] == b[j - 1]) dp[i][j] = 1 + dp[i - 1][j - 1];\n            else dp[i][j] = dp[i - 1][j] > dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];\n        }\n    }\n    printf("%d\\n", dp[m][n]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    string a, b;\n    cin >> a >> b;\n    int m = a.size(), n = b.size();\n    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));\n    for (int i = 1; i <= m; i++) {\n        for (int j = 1; j <= n; j++) {\n            if (a[i - 1] == b[j - 1]) dp[i][j] = 1 + dp[i - 1][j - 1];\n            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);\n        }\n    }\n    cout << dp[m][n] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String a = sc.next(), b = sc.next();\n        int m = a.length(), n = b.length();\n        int[][] dp = new int[m + 1][n + 1];\n        for (int i = 1; i <= m; i++) {\n            for (int j = 1; j <= n; j++) {\n                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = 1 + dp[i - 1][j - 1];\n                else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);\n            }\n        }\n        System.out.println(dp[m][n]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genHardWaterTwoPtr(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const trapMode = i % 2 === 0;
    const a1 = seededSeq(3500 + i, 8, 0, 12);
    const a2 = seededSeq(3600 + i, 10, 1, 15);
    const a3 = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];
    list.push(
      buildQuestion({
        id: `q-hard-water-${i + 1}`,
        title: `${trapMode ? 'Trapping Rain Water' : 'Max Water Container Area'} #${i + 1}`,
        difficulty: 'Hard',
        topic: 'Pointers',
        description: trapMode
          ? `Given N non-negative bar heights, compute how many total units of rainwater can be trapped between the bars.`
          : `Given N vertical line heights, find two lines that together with the x-axis form a container holding the maximum water: max((r - l) * min(h[l], h[r])).`,
        constraints: ['2 <= N <= 50000'],
        hints: ['Maintain left and right pointers and advance the side with the smaller height.'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const h = toks.slice(1, 1 + n);
          let l = 0, r = n - 1;
          if (trapMode) {
            let lMax = 0, rMax = 0, ans = 0;
            while (l < r) {
              if (h[l] < h[r]) {
                if (h[l] >= lMax) lMax = h[l];
                else ans += lMax - h[l];
                l++;
              } else {
                if (h[r] >= rMax) rMax = h[r];
                else ans += rMax - h[r];
                r--;
              }
            }
            return String(ans);
          } else {
            let best = 0;
            while (l < r) {
              const area = (r - l) * Math.min(h[l], h[r]);
              if (area > best) best = area;
              if (h[l] < h[r]) l++;
              else r--;
            }
            return String(best);
          }
        },
        starterCode: trapMode
          ? {
              JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0], h = toks.slice(1, 1 + n);\nlet l = 0, r = n - 1, lMax = 0, rMax = 0, ans = 0;\nwhile (l < r) {\n  if (h[l] < h[r]) { if (h[l] >= lMax) lMax = h[l]; else ans += lMax - h[l]; l++; }\n  else { if (h[r] >= rMax) rMax = h[r]; else ans += rMax - h[r]; r--; }\n}\nconsole.log(ans);`,
              Python: `n = int(input().strip())\nh = list(map(int, input().split()))\nl = 0\nr = n - 1\nlMax = 0\nrMax = 0\nans = 0\nwhile l < r:\n    if h[l] < h[r]:\n        if h[l] >= lMax:\n            lMax = h[l]\n        else:\n            ans += lMax - h[l]\n        l += 1\n    else:\n        if h[r] >= rMax:\n            rMax = h[r]\n        else:\n            ans += rMax - h[r]\n        r -= 1\nprint(ans)`,
              C: `#include <stdio.h>\nint main() {\n    int n, h[50005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &h[i]);\n    int l = 0, r = n - 1, lMax = 0, rMax = 0, ans = 0;\n    while (l < r) {\n        if (h[l] < h[r]) { if (h[l] >= lMax) lMax = h[l]; else ans += lMax - h[l]; l++; }\n        else { if (h[r] >= rMax) rMax = h[r]; else ans += rMax - h[r]; r--; }\n    }\n    printf("%d\\n", ans);\n    return 0;\n}`,
              'C++': `#include <iostream>\nusing namespace std;\nint main() {\n    int n, h[50005];\n    cin >> n;\n    for (int i = 0; i < n; i++) cin >> h[i];\n    int l = 0, r = n - 1, lMax = 0, rMax = 0, ans = 0;\n    while (l < r) {\n        if (h[l] < h[r]) { if (h[l] >= lMax) lMax = h[l]; else ans += lMax - h[l]; l++; }\n        else { if (h[r] >= rMax) rMax = h[r]; else ans += rMax - h[r]; r--; }\n    }\n    cout << ans << endl;\n    return 0;\n}`,
              Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] h = new int[n];\n        for (int i = 0; i < n; i++) h[i] = sc.nextInt();\n        int l = 0, r = n - 1, lMax = 0, rMax = 0, ans = 0;\n        while (l < r) {\n            if (h[l] < h[r]) { if (h[l] >= lMax) lMax = h[l]; else ans += lMax - h[l]; l++; }\n            else { if (h[r] >= rMax) rMax = h[r]; else ans += rMax - h[r]; r--; }\n        }\n        System.out.println(ans);\n    }\n}`,
            }
          : {
              JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0], h = toks.slice(1, 1 + n);\nlet l = 0, r = n - 1, best = 0;\nwhile (l < r) {\n  const area = (r - l) * Math.min(h[l], h[r]);\n  if (area > best) best = area;\n  if (h[l] < h[r]) l++; else r--;\n}\nconsole.log(best);`,
              Python: `n = int(input().strip())\nh = list(map(int, input().split()))\nl = 0\nr = n - 1\nbest = 0\nwhile l < r:\n    area = (r - l) * min(h[l], h[r])\n    if area > best:\n        best = area\n    if h[l] < h[r]:\n        l += 1\n    else:\n        r -= 1\nprint(best)`,
              C: `#include <stdio.h>\nint main() {\n    int n, h[50005];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &h[i]);\n    int l = 0, r = n - 1, best = 0;\n    while (l < r) {\n        int mn = h[l] < h[r] ? h[l] : h[r];\n        int area = (r - l) * mn;\n        if (area > best) best = area;\n        if (h[l] < h[r]) l++; else r--;\n    }\n    printf("%d\\n", best);\n    return 0;\n}`,
              'C++': `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n    int n, h[50005];\n    cin >> n;\n    for (int i = 0; i < n; i++) cin >> h[i];\n    int l = 0, r = n - 1, best = 0;\n    while (l < r) {\n        int area = (r - l) * min(h[l], h[r]);\n        if (area > best) best = area;\n        if (h[l] < h[r]) l++; else r--;\n    }\n    cout << best << endl;\n    return 0;\n}`,
              Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] h = new int[n];\n        for (int i = 0; i < n; i++) h[i] = sc.nextInt();\n        int l = 0, r = n - 1, best = 0;\n        while (l < r) {\n            int area = (r - l) * Math.min(h[l], h[r]);\n            if (area > best) best = area;\n            if (h[l] < h[r]) l++; else r--;\n        }\n        System.out.println(best);\n    }\n}`,
            },
      })
    );
  }
  return list;
}

// ============================================================================
// TIER 5: EXTREME (199 generated + 1 base = 200)
// ============================================================================

function genExtremeGridPath(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const r = 3 + (i % 3);
    const c = 3 + ((i + 1) % 3);
    const g1 = seededSeq(3700 + i, r * c, 1, 15);
    const g2 = seededSeq(3800 + i, r * c, 2, 20);
    const g3 = seededSeq(3900 + i, r * c, 1, 9);
    const fmtGrid = (g: number[]) => {
      const lines = [`${r} ${c}`];
      for (let row = 0; row < r; row++) lines.push(g.slice(row * c, (row + 1) * c).join(' '));
      return lines.join('\n');
    };
    list.push(
      buildQuestion({
        id: `q-ext-grid-${i + 1}`,
        title: `2D Grid Minimum Cost Path (${r}x${c}) #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Data Structures',
        description: `Given R and C followed by an R x C grid of positive cell costs, find the minimum total cost from top-left (0, 0) to bottom-right (R-1, C-1) moving only right or down.`,
        constraints: ['1 <= R, C <= 100'],
        hints: ['dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1]).'],
        inputs: [fmtGrid(g1), fmtGrid(g2), fmtGrid(g3)],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const R = toks[0], C = toks[1];
          const dp = Array.from({ length: R }, () => Array(C).fill(0));
          for (let x = 0; x < R; x++) {
            for (let y = 0; y < C; y++) {
              const v = toks[2 + x * C + y];
              if (x === 0 && y === 0) dp[x][y] = v;
              else if (x === 0) dp[x][y] = v + dp[x][y - 1];
              else if (y === 0) dp[x][y] = v + dp[x - 1][y];
              else dp[x][y] = v + Math.min(dp[x - 1][y], dp[x][y - 1]);
            }
          }
          return String(dp[R - 1][C - 1]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst R = toks[0], C = toks[1];\nconst dp = Array.from({ length: R }, () => Array(C).fill(0));\nfor (let i = 0; i < R; i++) {\n  for (let j = 0; j < C; j++) {\n    const v = toks[2 + i * C + j];\n    if (i === 0 && j === 0) dp[i][j] = v;\n    else if (i === 0) dp[i][j] = v + dp[i][j - 1];\n    else if (j === 0) dp[i][j] = v + dp[i - 1][j];\n    else dp[i][j] = v + Math.min(dp[i - 1][j], dp[i][j - 1]);\n  }\n}\nconsole.log(dp[R - 1][C - 1]);`,
          Python: `R, C = map(int, input().split())\ndp = [[0] * (C) for _ in range(R)]\nfor i in range(R):\n    row = list(map(int, input().split()))\n    for j in range(C):\n        v = row[j]\n        if i == 0 and j == 0:\n            dp[i][j] = v\n        elif i == 0:\n            dp[i][j] = v + dp[i][j - 1]\n        elif j == 0:\n            dp[i][j] = v + dp[i - 1][j]\n        else:\n            dp[i][j] = v + min(dp[i - 1][j], dp[i][j - 1])\nprint(dp[R - 1][C - 1])`,
          C: `#include <stdio.h>\nint dp[105][105];\nint main() {\n    int R, C, v;\n    scanf("%d %d", &R, &C);\n    for (int i = 0; i < R; i++) {\n        for (int j = 0; j < C; j++) {\n            scanf("%d", &v);\n            if (i == 0 && j == 0) dp[i][j] = v;\n            else if (i == 0) dp[i][j] = v + dp[i][j - 1];\n            else if (j == 0) dp[i][j] = v + dp[i - 1][j];\n            else dp[i][j] = v + (dp[i - 1][j] < dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1]);\n        }\n    }\n    printf("%d\\n", dp[R - 1][C - 1]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    int R, C, v;\n    cin >> R >> C;\n    vector<vector<int>> dp(R, vector<int>(C, 0));\n    for (int i = 0; i < R; i++) {\n        for (int j = 0; j < C; j++) {\n            cin >> v;\n            if (i == 0 && j == 0) dp[i][j] = v;\n            else if (i == 0) dp[i][j] = v + dp[i][j - 1];\n            else if (j == 0) dp[i][j] = v + dp[i - 1][j];\n            else dp[i][j] = v + min(dp[i - 1][j], dp[i][j - 1]);\n        }\n    }\n    cout << dp[R - 1][C - 1] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int R = sc.nextInt(), C = sc.nextInt();\n        int[][] dp = new int[R][C];\n        for (int i = 0; i < R; i++) {\n            for (int j = 0; j < C; j++) {\n                int v = sc.nextInt();\n                if (i == 0 && j == 0) dp[i][j] = v;\n                else if (i == 0) dp[i][j] = v + dp[i][j - 1];\n                else if (j == 0) dp[i][j] = v + dp[i - 1][j];\n                else dp[i][j] = v + Math.min(dp[i - 1][j], dp[i][j - 1]);\n            }\n        }\n        System.out.println(dp[R - 1][C - 1]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genExtremeWeightedEdit(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const ci = 1 + (i % 3);
    const cd = 1 + ((i + 1) % 3);
    const cr = 2 + (i % 3);
    const a1 = seededStr(4000 + i, 6, 'abcd');
    const b1 = seededStr(4100 + i, 7, 'abcd');
    const a2 = seededStr(4200 + i, 8, 'xyzab');
    const b2 = seededStr(4300 + i, 6, 'xyzab');
    const a3 = 'abc';
    const b3 = 'abc';
    list.push(
      buildQuestion({
        id: `q-ext-edit-${i + 1}`,
        title: `Weighted Edit Alignment (${ci}/${cd}/${cr}) #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Strings',
        description: `Given two strings A and B, compute the minimum total cost to transform A into B with insert cost ${ci}, delete cost ${cd}, and replace cost ${cr}.`,
        constraints: ['1 <= |A|, |B| <= 300'],
        hints: ['Base cases: dp[i][0] = i * delCost, dp[0][j] = j * insCost.'],
        inputs: [`${a1}\n${b1}`, `${a2}\n${b2}`, `${a3}\n${b3}`],
        solve: (inp) => {
          const [a, b] = inp.trim().split(/\r?\n/);
          const m = a.length, n = b.length;
          const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
          for (let r = 0; r <= m; r++) dp[r][0] = r * cd;
          for (let c = 0; c <= n; c++) dp[0][c] = c * ci;
          for (let r = 1; r <= m; r++) {
            for (let c = 1; c <= n; c++) {
              if (a[r - 1] === b[c - 1]) dp[r][c] = dp[r - 1][c - 1];
              else dp[r][c] = Math.min(dp[r - 1][c] + cd, dp[r][c - 1] + ci, dp[r - 1][c - 1] + cr);
            }
          }
          return String(dp[m][n]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst [a, b] = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);\nconst m = a.length, n = b.length;\nconst dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));\nfor (let i = 0; i <= m; i++) dp[i][0] = i * ${cd};\nfor (let j = 0; j <= n; j++) dp[0][j] = j * ${ci};\nfor (let i = 1; i <= m; i++) {\n  for (let j = 1; j <= n; j++) {\n    if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1];\n    else dp[i][j] = Math.min(dp[i - 1][j] + ${cd}, dp[i][j - 1] + ${ci}, dp[i - 1][j - 1] + ${cr});\n  }\n}\nconsole.log(dp[m][n]);`,
          Python: `a = input().strip()\nb = input().strip()\nm, n = len(a), len(b)\ndp = [[0] * (n + 1) for _ in range(m + 1)]\nfor i in range(m + 1):\n    dp[i][0] = i * ${cd}\nfor j in range(n + 1):\n    dp[0][j] = j * ${ci}\nfor i in range(1, m + 1):\n    for j in range(1, n + 1):\n        if a[i - 1] == b[j - 1]:\n            dp[i][j] = dp[i - 1][j - 1]\n        else:\n            dp[i][j] = min(dp[i - 1][j] + ${cd}, dp[i][j - 1] + ${ci}, dp[i - 1][j - 1] + ${cr})\nprint(dp[m][n])`,
          C: `#include <stdio.h>\n#include <string.h>\nint min3(int a, int b, int c) { int m = a < b ? a : b; return m < c ? m : c; }\nint dp[305][305];\nint main() {\n    char a[305], b[305];\n    scanf("%s %s", a, b);\n    int m = strlen(a), n = strlen(b);\n    for (int i = 0; i <= m; i++) dp[i][0] = i * ${cd};\n    for (int j = 0; j <= n; j++) dp[0][j] = j * ${ci};\n    for (int i = 1; i <= m; i++) {\n        for (int j = 1; j <= n; j++) {\n            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1];\n            else dp[i][j] = min3(dp[i - 1][j] + ${cd}, dp[i][j - 1] + ${ci}, dp[i - 1][j - 1] + ${cr});\n        }\n    }\n    printf("%d\\n", dp[m][n]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    string a, b;\n    cin >> a >> b;\n    int m = a.size(), n = b.size();\n    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));\n    for (int i = 0; i <= m; i++) dp[i][0] = i * ${cd};\n    for (int j = 0; j <= n; j++) dp[0][j] = j * ${ci};\n    for (int i = 1; i <= m; i++) {\n        for (int j = 1; j <= n; j++) {\n            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1];\n            else dp[i][j] = min({dp[i - 1][j] + ${cd}, dp[i][j - 1] + ${ci}, dp[i - 1][j - 1] + ${cr}});\n        }\n    }\n    cout << dp[m][n] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String a = sc.next(), b = sc.next();\n        int m = a.length(), n = b.length();\n        int[][] dp = new int[m + 1][n + 1];\n        for (int i = 0; i <= m; i++) dp[i][0] = i * ${cd};\n        for (int j = 0; j <= n; j++) dp[0][j] = j * ${ci};\n        for (int i = 1; i <= m; i++) {\n            for (int j = 1; j <= n; j++) {\n                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];\n                else dp[i][j] = Math.min(dp[i - 1][j] + ${cd}, Math.min(dp[i][j - 1] + ${ci}, dp[i - 1][j - 1] + ${cr}));\n            }\n        }\n        System.out.println(dp[m][n]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genExtremeKnapsack(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const cap = 15 + (i % 20);
    const makeCase = (seed: number, n: number) => {
      const ws = seededSeq(seed, n, 2, 12);
      const vs = seededSeq(seed + 77, n, 10, 60);
      return `${n}\n${ws.map((w, idx) => `${w} ${vs[idx]}`).join('\n')}`;
    };
    list.push(
      buildQuestion({
        id: `q-ext-knap-${i + 1}`,
        title: `0/1 Knapsack Profit Maximization (W=${cap}) #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Data Structures',
        description: `Given N items, each on a line with weight w and value v, find the maximum total value achievable without exceeding capacity ${cap}.`,
        constraints: ['1 <= N <= 100', `1 <= W <= ${cap}`],
        hints: ['Iterate capacity w backwards from W down to weight[i] updating dp[w] = max(dp[w], dp[w - w_i] + v_i).'],
        inputs: [makeCase(4400 + i, 5), makeCase(4500 + i, 7), makeCase(4600 + i, 4)],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const dp = Array(cap + 1).fill(0);
          for (let j = 0; j < n; j++) {
            const wt = toks[1 + j * 2], val = toks[2 + j * 2];
            for (let w = cap; w >= wt; w--) {
              if (dp[w - wt] + val > dp[w]) dp[w] = dp[w - wt] + val;
            }
          }
          return String(dp[cap]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nconst dp = Array(${cap + 1}).fill(0);\nfor (let i = 0; i < n; i++) {\n  const wt = toks[1 + i * 2], val = toks[2 + i * 2];\n  for (let w = ${cap}; w >= wt; w--) {\n    if (dp[w - wt] + val > dp[w]) dp[w] = dp[w - wt] + val;\n  }\n}\nconsole.log(dp[${cap}]);`,
          Python: `n = int(input().strip())\ndp = [0] * (${cap + 1})\nfor _ in range(n):\n    wt, val = map(int, input().split())\n    for w in range(${cap}, wt - 1, -1):\n        if dp[w - wt] + val > dp[w]:\n            dp[w] = dp[w - wt] + val\nprint(dp[${cap}])`,
          C: `#include <stdio.h>\nint main() {\n    int n, wt, val;\n    int dp[${cap + 5}] = {0};\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) {\n        scanf("%d %d", &wt, &val);\n        for (int w = ${cap}; w >= wt; w--) {\n            if (dp[w - wt] + val > dp[w]) dp[w] = dp[w - wt] + val;\n        }\n    }\n    printf("%d\\n", dp[${cap}]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n, wt, val;\n    cin >> n;\n    vector<int> dp(${cap + 1}, 0);\n    for (int i = 0; i < n; i++) {\n        cin >> wt >> val;\n        for (int w = ${cap}; w >= wt; w--) {\n            if (dp[w - wt] + val > dp[w]) dp[w] = dp[w - wt] + val;\n        }\n    }\n    cout << dp[${cap}] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] dp = new int[${cap + 1}];\n        for (int i = 0; i < n; i++) {\n            int wt = sc.nextInt(), val = sc.nextInt();\n            for (int w = ${cap}; w >= wt; w--) {\n                if (dp[w - wt] + val > dp[w]) dp[w] = dp[w - wt] + val;\n            }\n        }\n        System.out.println(dp[${cap}]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genExtremeLPS(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const alpha = ['abcde', 'abac', 'xyzw'][i % 3];
    const s1 = seededStr(4700 + i, 9, alpha);
    const s2 = seededStr(4800 + i, 11, alpha);
    const s3 = 'bbbab';
    list.push(
      buildQuestion({
        id: `q-ext-lps-${i + 1}`,
        title: `Longest Palindromic Subsequence #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Strings',
        description: `Given a lowercase string S, find the length of the longest palindromic subsequence in S.`,
        constraints: ['1 <= |S| <= 300'],
        hints: ['Interval DP: if S[i] == S[j], dp[i][j] = 2 + dp[i+1][j-1]; else max(dp[i+1][j], dp[i][j-1]).'],
        inputs: [s1, s2, s3],
        solve: (inp) => {
          const s = inp.trim();
          const n = s.length;
          const dp = Array.from({ length: n }, () => Array(n).fill(0));
          for (let r = n - 1; r >= 0; r--) {
            dp[r][r] = 1;
            for (let c = r + 1; c < n; c++) {
              if (s[r] === s[c]) dp[r][c] = 2 + dp[r + 1][c - 1];
              else dp[r][c] = Math.max(dp[r + 1][c], dp[r][c - 1]);
            }
          }
          return String(dp[0][n - 1]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nconst n = s.length;\nconst dp = Array.from({ length: n }, () => Array(n).fill(0));\nfor (let i = n - 1; i >= 0; i--) {\n  dp[i][i] = 1;\n  for (let j = i + 1; j < n; j++) {\n    if (s[i] === s[j]) dp[i][j] = 2 + dp[i + 1][j - 1];\n    else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);\n  }\n}\nconsole.log(dp[0][n - 1]);`,
          Python: `s = input().strip()\nn = len(s)\ndp = [[0] * (n) for _ in range(n)]\nfor i in range(n - 1, -1, -1):\n    dp[i][i] = 1\n    for j in range(i + 1, n):\n        if s[i] == s[j]:\n            dp[i][j] = 2 + dp[i + 1][j - 1]\n        else:\n            dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])\nprint(dp[0][n - 1])`,
          C: `#include <stdio.h>\n#include <string.h>\nint dp[305][305];\nint main() {\n    char s[305];\n    scanf("%s", s);\n    int n = strlen(s);\n    for (int i = n - 1; i >= 0; i--) {\n        dp[i][i] = 1;\n        for (int j = i + 1; j < n; j++) {\n            if (s[i] == s[j]) dp[i][j] = 2 + dp[i + 1][j - 1];\n            else dp[i][j] = dp[i + 1][j] > dp[i][j - 1] ? dp[i + 1][j] : dp[i][j - 1];\n        }\n    }\n    printf("%d\\n", dp[0][n - 1]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    string s;\n    cin >> s;\n    int n = s.size();\n    vector<vector<int>> dp(n, vector<int>(n, 0));\n    for (int i = n - 1; i >= 0; i--) {\n        dp[i][i] = 1;\n        for (int j = i + 1; j < n; j++) {\n            if (s[i] == s[j]) dp[i][j] = 2 + dp[i + 1][j - 1];\n            else dp[i][j] = max(dp[i + 1][j], dp[i][j - 1]);\n        }\n    }\n    cout << dp[0][n - 1] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int n = s.length();\n        int[][] dp = new int[n][n];\n        for (int i = n - 1; i >= 0; i--) {\n            dp[i][i] = 1;\n            for (int j = i + 1; j < n; j++) {\n                if (s.charAt(i) == s.charAt(j)) dp[i][j] = 2 + dp[i + 1][j - 1];\n                else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);\n            }\n        }\n        System.out.println(dp[0][n - 1]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genExtremeStockFee(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const fee = 2 + (i % 6);
    const a1 = seededSeq(4900 + i, 8, 1, 25);
    const a2 = seededSeq(5000 + i, 10, 5, 35);
    const a3 = [1, 3, 2, 8, 4, 9];
    list.push(
      buildQuestion({
        id: `q-ext-stock-${i + 1}`,
        title: `Stock Trading with Fee (F=${fee}) #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Arrays',
        description: `Given N daily stock prices, compute the maximum profit achievable with unlimited buy/sell transactions (at most 1 stock held at a time) when each sell incurs a transaction fee of ${fee}.`,
        constraints: ['1 <= N <= 50000'],
        hints: ['Maintain cash = max(cash, hold + price - fee) and hold = max(hold, cash - price).'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          let cash = 0, hold = -toks[1];
          for (let j = 2; j <= n; j++) {
            const p = toks[j];
            const nextCash = Math.max(cash, hold + p - fee);
            const nextHold = Math.max(hold, cash - p);
            cash = nextCash;
            hold = nextHold;
          }
          return String(cash);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0];\nlet cash = 0, hold = -toks[1];\nfor (let i = 2; i <= n; i++) {\n  const p = toks[i];\n  const nc = Math.max(cash, hold + p - ${fee});\n  const nh = Math.max(hold, cash - p);\n  cash = nc; hold = nh;\n}\nconsole.log(cash);`,
          Python: `n = int(input().strip())\np = list(map(int, input().split()))\ncash = 0\nhold = -p[0]\nfor i in range(1, n):\n    nc = max(cash, hold + p[i] - ${fee})\n    nh = max(hold, cash - p[i])\n    cash = nc\n    hold = nh\nprint(cash)`,
          C: `#include <stdio.h>\nint main() {\n    int n, p;\n    scanf("%d %d", &n, &p);\n    long long cash = 0, hold = -p;\n    for (int i = 1; i < n; i++) {\n        scanf("%d", &p);\n        long long nc = cash > hold + p - ${fee} ? cash : hold + p - ${fee};\n        long long nh = hold > cash - p ? hold : cash - p;\n        cash = nc; hold = nh;\n    }\n    printf("%lld\\n", cash);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n    int n, p;\n    cin >> n >> p;\n    long long cash = 0, hold = -p;\n    for (int i = 1; i < n; i++) {\n        cin >> p;\n        long long nc = max(cash, hold + p - ${fee});\n        long long nh = max(hold, cash - p);\n        cash = nc; hold = nh;\n    }\n    cout << cash << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long p0 = sc.nextLong();\n        long cash = 0, hold = -p0;\n        for (int i = 1; i < n; i++) {\n            long p = sc.nextLong();\n            long nc = Math.max(cash, hold + p - ${fee});\n            long nh = Math.max(hold, cash - p);\n            cash = nc; hold = nh;\n        }\n        System.out.println(cash);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genExtremePartitionWays(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const maxLen = 2 + (i % 3);
    const maxSum = 12 + (i % 10);
    const a1 = seededSeq(5100 + i, 7, 1, 7);
    const a2 = seededSeq(5200 + i, 9, 2, 8);
    const a3 = [2, 3, 2, 3];
    const MOD = 1000000007;
    list.push(
      buildQuestion({
        id: `q-ext-part-${i + 1}`,
        title: `Bounded Segment Partition Ways (K=${maxLen}) #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Recursion',
        description: `Given N positive integers, count the number of ways (modulo 1000000007) to partition the array into contiguous segments such that each segment has length at most ${maxLen} and sum at most ${maxSum}.`,
        constraints: ['1 <= N <= 5000'],
        hints: [`dp[i] = sum(dp[i - len]) for 1 <= len <= ${maxLen} where subarray sum <= ${maxSum}.`],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          const dp = Array(n + 1).fill(0);
          dp[0] = 1;
          for (let x = 1; x <= n; x++) {
            let s = 0;
            for (let len = 1; len <= maxLen && x - len >= 0; len++) {
              s += arr[x - len];
              if (s <= maxSum) dp[x] = (dp[x] + dp[x - len]) % MOD;
              else break;
            }
          }
          return String(dp[n]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0], arr = toks.slice(1, 1 + n);\nconst dp = Array(n + 1).fill(0);\ndp[0] = 1;\nfor (let i = 1; i <= n; i++) {\n  let s = 0;\n  for (let len = 1; len <= ${maxLen} && i - len >= 0; len++) {\n    s += arr[i - len];\n    if (s <= ${maxSum}) dp[i] = (dp[i] + dp[i - len]) % 1000000007;\n    else break;\n  }\n}\nconsole.log(dp[n]);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\ndp = [0] * (n + 1)\ndp[0] = 1\nfor i in range(1, n + 1):\n    s = 0\n    for l in range(1, ${maxLen + 1}):\n        if i - l < 0:\n            break\n        s += arr[i - l]\n        if s <= ${maxSum}:\n            dp[i] = (dp[i] + dp[i - l]) % 1000000007\n        else:\n            break\nprint(dp[n])`,
          C: `#include <stdio.h>\nint main() {\n    int n, arr[5005];\n    long long dp[5005] = {0};\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    dp[0] = 1;\n    for (int i = 1; i <= n; i++) {\n        int s = 0;\n        for (int len = 1; len <= ${maxLen} && i - len >= 0; len++) {\n            s += arr[i - len];\n            if (s <= ${maxSum}) dp[i] = (dp[i] + dp[i - len]) % 1000000007;\n            else break;\n        }\n    }\n    printf("%lld\\n", dp[n]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    vector<long long> dp(n + 1, 0);\n    dp[0] = 1;\n    for (int i = 1; i <= n; i++) {\n        int s = 0;\n        for (int len = 1; len <= ${maxLen} && i - len >= 0; len++) {\n            s += arr[i - len];\n            if (s <= ${maxSum}) dp[i] = (dp[i] + dp[i - len]) % 1000000007;\n            else break;\n        }\n    }\n    cout << dp[n] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        long[] dp = new long[n + 1];\n        dp[0] = 1;\n        for (int i = 1; i <= n; i++) {\n            int s = 0;\n            for (int len = 1; len <= ${maxLen} && i - len >= 0; len++) {\n                s += arr[i - len];\n                if (s <= ${maxSum}) dp[i] = (dp[i] + dp[i - len]) % 1000000007;\n                else break;\n            }\n        }\n        System.out.println(dp[n]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genExtremeMergeStones(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const a1 = seededSeq(5300 + i, 5, 2, 15);
    const a2 = seededSeq(5400 + i, 6, 1, 20);
    const a3 = [3, 2, 4, 1];
    list.push(
      buildQuestion({
        id: `q-ext-merge-${i + 1}`,
        title: `Optimal Adjacent Pile Merge DP #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Recursion',
        description: `Given N pile sizes, you can merge two adjacent piles at a cost equal to the sum of the two piles. Find the minimum total cost to merge all N piles into a single pile.`,
        constraints: ['1 <= N <= 100'],
        hints: ['Interval DP: dp[i][j] = min_{i <= k < j} (dp[i][k] + dp[k+1][j]) + sum(i..j).'],
        inputs: [`${a1.length}\n${a1.join(' ')}`, `${a2.length}\n${a2.join(' ')}`, `${a3.length}\n${a3.join(' ')}`],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0];
          const arr = toks.slice(1, 1 + n);
          const pref = Array(n + 1).fill(0);
          for (let j = 0; j < n; j++) pref[j + 1] = pref[j] + arr[j];
          const dp = Array.from({ length: n }, () => Array(n).fill(0));
          for (let len = 2; len <= n; len++) {
            for (let l = 0; l + len - 1 < n; l++) {
              const r = l + len - 1;
              let best = 1000000000;
              for (let k = l; k < r; k++) {
                const c = dp[l][k] + dp[k + 1][r];
                if (c < best) best = c;
              }
              dp[l][r] = best + (pref[r + 1] - pref[l]);
            }
          }
          return String(dp[0][n - 1]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0], arr = toks.slice(1, 1 + n);\nconst pref = Array(n + 1).fill(0);\nfor (let i = 0; i < n; i++) pref[i + 1] = pref[i] + arr[i];\nconst dp = Array.from({ length: n }, () => Array(n).fill(0));\nfor (let len = 2; len <= n; len++) {\n  for (let l = 0; l + len - 1 < n; l++) {\n    const r = l + len - 1;\n    let best = 1000000000;\n    for (let k = l; k < r; k++) if (dp[l][k] + dp[k + 1][r] < best) best = dp[l][k] + dp[k + 1][r];\n    dp[l][r] = best + pref[r + 1] - pref[l];\n  }\n}\nconsole.log(dp[0][n - 1]);`,
          Python: `n = int(input().strip())\narr = list(map(int, input().split()))\npref = [0] * (n + 1)\nfor i in range(n):\n    pref[i + 1] = pref[i] + arr[i]\ndp = [[0] * (n) for _ in range(n)]\nfor length in range(2, n + 1):\n    for l in range(0, n - length + 1):\n        r = l + length - 1\n        best = 1000000000\n        for k in range(l, r):\n            if dp[l][k] + dp[k + 1][r] < best:\n                best = dp[l][k] + dp[k + 1][r]\n        dp[l][r] = best + pref[r + 1] - pref[l]\nprint(dp[0][n - 1])`,
          C: `#include <stdio.h>\nint dp[105][105];\nint main() {\n    int n;\n    int arr[105];\n    int pref[105];\n    scanf("%d", &n);\n    pref[0] = 0;\n    for (int i = 0; i < n; i++) { scanf("%d", &arr[i]); pref[i + 1] = pref[i] + arr[i]; dp[i][i] = 0; }\n    for (int len = 2; len <= n; len++) {\n        for (int l = 0; l + len - 1 < n; l++) {\n            int r = l + len - 1, best = 1000000000;\n            for (int k = l; k < r; k++) if (dp[l][k] + dp[k + 1][r] < best) best = dp[l][k] + dp[k + 1][r];\n            dp[l][r] = best + pref[r + 1] - pref[l];\n        }\n    }\n    printf("%d\\n", dp[0][n - 1]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n;\n    cin >> n;\n    vector<int> arr(n);\n    vector<int> pref(n + 1, 0);\n    for (int i = 0; i < n; i++) { cin >> arr[i]; pref[i + 1] = pref[i] + arr[i]; }\n    vector<vector<int>> dp(n, vector<int>(n, 0));\n    for (int len = 2; len <= n; len++) {\n        for (int l = 0; l + len - 1 < n; l++) {\n            int r = l + len - 1, best = 1000000000;\n            for (int k = l; k < r; k++) if (dp[l][k] + dp[k + 1][r] < best) best = dp[l][k] + dp[k + 1][r];\n            dp[l][r] = best + pref[r + 1] - pref[l];\n        }\n    }\n    cout << dp[0][n - 1] << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        int[] pref = new int[n + 1];\n        for (int i = 0; i < n; i++) { arr[i] = sc.nextInt(); pref[i + 1] = pref[i] + arr[i]; }\n        int[][] dp = new int[n][n];\n        for (int len = 2; len <= n; len++) {\n            for (int l = 0; l + len - 1 < n; l++) {\n                int r = l + len - 1, best = 1000000000;\n                for (int k = l; k < r; k++) if (dp[l][k] + dp[k + 1][r] < best) best = dp[l][k] + dp[k + 1][r];\n                dp[l][r] = best + pref[r + 1] - pref[l];\n            }\n        }\n        System.out.println(dp[0][n - 1]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

function genExtremeShortestPath(count: number): CodingQuestion[] {
  const list: CodingQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const w1 = 2 + (i % 7);
    const w2 = 3 + ((i * 2) % 8);
    const w3 = 1 + (i % 5);
    const w4 = 4 + (i % 6);
    const g1 = `4 5\n0 1 ${w1}\n1 3 ${w2 + 5}\n0 2 ${w3}\n2 3 ${w4}\n1 2 1`;
    const g2 = `5 6\n0 1 ${w2}\n0 2 ${w1 + 4}\n1 2 2\n1 3 ${w4 + 2}\n2 4 ${w3 + w4}\n3 4 1`;
    const g3 = `4 2\n0 1 5\n2 3 4`;
    list.push(
      buildQuestion({
        id: `q-ext-sp-${i + 1}`,
        title: `Shortest Directed Graph Path #${i + 1}`,
        difficulty: 'Extreme',
        topic: 'Data Structures',
        description: `Given N vertices (0 to N-1) and M directed weighted edges (u v w), compute the minimum distance from vertex 0 to vertex N-1, or -1 if unreachable.`,
        constraints: ['2 <= N <= 80', '0 <= M <= 500', '1 <= w <= 10000'],
        hints: ['Relax all edges N-1 times (Bellman-Ford) or run Floyd-Warshall on the distance matrix.'],
        inputs: [g1, g2, g3],
        solve: (inp) => {
          const toks = inp.trim().split(/\s+/).map(Number);
          const n = toks[0], m = toks[1];
          const INF = 1000000000;
          const dist = Array(n).fill(INF);
          dist[0] = 0;
          for (let iter = 0; iter < n - 1; iter++) {
            for (let e = 0; e < m; e++) {
              const u = toks[2 + e * 3], v = toks[3 + e * 3], w = toks[4 + e * 3];
              if (dist[u] < INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
            }
          }
          return String(dist[n - 1] >= INF ? -1 : dist[n - 1]);
        },
        starterCode: {
          JavaScript: `const fs = require('fs');\nconst toks = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = toks[0], m = toks[1];\nconst INF = 1000000000;\nconst dist = Array(n).fill(INF);\ndist[0] = 0;\nfor (let it = 0; it < n - 1; it++) {\n  for (let e = 0; e < m; e++) {\n    const u = toks[2 + e * 3], v = toks[3 + e * 3], w = toks[4 + e * 3];\n    if (dist[u] < INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;\n  }\n}\nconsole.log(dist[n - 1] >= INF ? -1 : dist[n - 1]);`,
          Python: `n, m = map(int, input().split())\nedges = []\nfor _ in range(m):\n    u, v, w = map(int, input().split())\n    edges.append([u, v, w])\nINF = 1000000000\ndist = [INF] * n\ndist[0] = 0\nfor _ in range(n - 1):\n    for e in edges:\n        u = e[0]\n        v = e[1]\n        w = e[2]\n        if dist[u] < INF and dist[u] + w < dist[v]:\n            dist[v] = dist[u] + w\nprint(-1 if dist[n - 1] >= INF else dist[n - 1])`,
          C: `#include <stdio.h>\nint main() {\n    int n, m;\n    int eu[505];\n    int ev[505];\n    int ew[505];\n    int dist[105];\n    int INF = 1000000000;\n    scanf("%d %d", &n, &m);\n    for (int i = 0; i < m; i++) scanf("%d %d %d", &eu[i], &ev[i], &ew[i]);\n    for (int i = 0; i < n; i++) dist[i] = INF;\n    dist[0] = 0;\n    for (int it = 0; it < n - 1; it++) {\n        for (int e = 0; e < m; e++) {\n            if (dist[eu[e]] < INF && dist[eu[e]] + ew[e] < dist[ev[e]]) dist[ev[e]] = dist[eu[e]] + ew[e];\n        }\n    }\n    printf("%d\\n", dist[n - 1] >= INF ? -1 : dist[n - 1]);\n    return 0;\n}`,
          'C++': `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n, m;\n    cin >> n >> m;\n    vector<int> eu(m);\n    vector<int> ev(m);\n    vector<int> ew(m);\n    for (int i = 0; i < m; i++) cin >> eu[i] >> ev[i] >> ew[i];\n    int INF = 1000000000;\n    vector<int> dist(n, INF);\n    dist[0] = 0;\n    for (int it = 0; it < n - 1; it++) {\n        for (int e = 0; e < m; e++) {\n            if (dist[eu[e]] < INF && dist[eu[e]] + ew[e] < dist[ev[e]]) dist[ev[e]] = dist[eu[e]] + ew[e];\n        }\n    }\n    cout << (dist[n - 1] >= INF ? -1 : dist[n - 1]) << endl;\n    return 0;\n}`,
          Java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        int[] eu = new int[m];\n        int[] ev = new int[m];\n        int[] ew = new int[m];\n        for (int i = 0; i < m; i++) { eu[i] = sc.nextInt(); ev[i] = sc.nextInt(); ew[i] = sc.nextInt(); }\n        int INF = 1000000000;\n        int[] dist = new int[n];\n        Arrays.fill(dist, INF);\n        dist[0] = 0;\n        for (int it = 0; it < n - 1; it++) {\n            for (int e = 0; e < m; e++) {\n                if (dist[eu[e]] < INF && dist[eu[e]] + ew[e] < dist[ev[e]]) dist[ev[e]] = dist[eu[e]] + ew[e];\n            }\n        }\n        System.out.println(dist[n - 1] >= INF ? -1 : dist[n - 1]);\n    }\n}`,
        },
      })
    );
  }
  return list;
}

export function generateRemainingQuestions(): CodingQuestion[] {
  // Exact counts per tier to reach 200 per difficulty when combined with the 15 base questions:
  // Base has: Beginner=3, Easy=5, Medium=4, Hard=2, Extreme=1 (total 15)
  const beginner = [
    ...genBeginnerLinear(25),
    ...genBeginnerOperators(25),
    ...genBeginnerConditionals(25),
    ...genBeginnerForLoops(25),
    ...genBeginnerWhileLoops(25),
    ...genBeginnerDoWhile(24),
    ...genBeginnerBreakContinue(24),
    ...genBeginnerArrays(24),
  ]; // 197

  const easy = [
    ...genEasyWeightedScore(25),
    ...genEasyBooleanRule(25),
    ...genEasyModuloSeries(25),
    ...genEasyReductionSteps(24),
    ...genEasyArraySpread(24),
    ...genEasyStrings(24),
    ...genEasyGcdFunction(24),
    ...genEasyTwoPointerMirror(24),
  ]; // 195

  const medium = [
    ...genMediumSlidingWindow(25),
    ...genMediumHashPairs(25),
    ...genMediumStringReduce(25),
    ...genMediumDivisorFn(25),
    ...genMediumSortedTwoPtr(24),
    ...genMediumRecursionMemo(24),
    ...genMediumStackDepth(24),
    ...genMediumRotateChecksum(24),
  ]; // 196

  const hard = [
    ...genHardHouseRobber(25),
    ...genHardSubsetCapacity(25),
    ...genHardLIS(25),
    ...genHardCoinChange(25),
    ...genHardBinarySearchCap(25),
    ...genHardMinBracketRemove(25),
    ...genHardLCS(24),
    ...genHardWaterTwoPtr(24),
  ]; // 198

  const extreme = [
    ...genExtremeGridPath(25),
    ...genExtremeWeightedEdit(25),
    ...genExtremeKnapsack(25),
    ...genExtremeLPS(25),
    ...genExtremeStockFee(25),
    ...genExtremePartitionWays(25),
    ...genExtremeMergeStones(25),
    ...genExtremeShortestPath(24),
  ]; // 199

  // Interleave difficulty tiers round-robin so "All Difficulties" presents a true Mixed Question stream
  const queues = [beginner, easy, medium, hard, extreme];
  const indices = [0, 0, 0, 0, 0];
  const mixed: CodingQuestion[] = [];
  const total = beginner.length + easy.length + medium.length + hard.length + extreme.length; // 985

  while (mixed.length < total) {
    for (let q = 0; q < queues.length; q++) {
      if (indices[q] < queues[q].length) {
        mixed.push(queues[q][indices[q]++]);
      }
    }
  }
  return mixed;
}
