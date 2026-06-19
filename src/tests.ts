import { Lexer } from "./lexer";
import { Parser } from "./parser";
import { Interpreter } from "./interpreter";

interface TestCase {
  name: string;
  code: string;
  expectedOutput: string[];
}

const testCases: TestCase[] = [
  {
    name: "Basic arithmetic and variables",
    code: `
x = 5
name = "Ayo"
say x + 2
say "hello " + name
`,
    expectedOutput: ["7", "hello Ayo"]
  },
  {
    name: "Boolean logic and conditionals",
    code: `
x = 5
when x > 3 say "big" otherwise say "small"
when x < 3 say "big" otherwise say "small"
`,
    expectedOutput: ["big", "small"]
  },
  {
    name: "Single-step functions",
    code: `
make greet(name) say "hello " + name
greet("Ayo")
`,
    expectedOutput: ["hello Ayo"]
  },
  {
    name: "Multi-step functions with block",
    code: `
make greet(name) then say "hello " + name then say "welcome!"
greet("Ayo")
`,
    expectedOutput: ["hello Ayo", "welcome!"]
  },
  {
    name: "Times loop",
    code: `
loop 3 times say "yo"
`,
    expectedOutput: ["yo", "yo", "yo"]
  },
  {
    name: "Times loop multi-step",
    code: `
loop 2 times then say "yo" then say "wassup"
`,
    expectedOutput: ["yo", "wassup", "yo", "wassup"]
  },
  {
    name: "List loop with literals",
    code: `
go through [1, 2, 3] as x say x
`,
    expectedOutput: ["1", "2", "3"]
  },
  {
    name: "List loop multi-step",
    code: `
go through [10, 20] as item then say item then say item + 1
`,
    expectedOutput: ["10", "11", "20", "21"]
  },
  {
    name: "Until loop (while condition is false)",
    code: `
x = 1
until x is 4 then x = x + 1 then say x
`,
    expectedOutput: ["2", "3", "4"]
  },
  {
    name: "Array addition",
    code: `
list = [1, 2] + [3, 4]
go through list as item say item
`,
    expectedOutput: ["1", "2", "3", "4"]
  }
];

function runTests() {
  console.log("=== Running imp3 Interpreter Tests ===");
  let passed = 0;

  for (const tc of testCases) {
    const outputs: string[] = [];
    const lexer = new Lexer(tc.code);
    
    try {
      const tokens = lexer.tokenize();
      const parser = new Parser(tokens);
      const program = parser.parse();
      
      const interpreter = new Interpreter((text) => {
        outputs.push(text);
      });
      
      interpreter.interpret(program);
      
      // Compare output
      const success = JSON.stringify(outputs) === JSON.stringify(tc.expectedOutput);
      if (success) {
        console.log(`[PASS] ${tc.name}`);
        passed++;
      } else {
        console.error(`[FAIL] ${tc.name}`);
        console.error(`  Expected: ${JSON.stringify(tc.expectedOutput)}`);
        console.error(`  Got:      ${JSON.stringify(outputs)}`);
      }
    } catch (err: any) {
      console.error(`[ERROR] ${tc.name} failed with compiler error: ${err.message}`);
    }
  }

  console.log(`\nTests completed: ${passed}/${testCases.length} passed.`);
  if (passed !== testCases.length) {
    process.exit(1);
  }
}

runTests();
