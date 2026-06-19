import "./style.css";
import { Lexer } from "./lexer";
import { Parser } from "./parser";
import { Interpreter } from "./interpreter";

// Preloaded examples
const EXAMPLES: Record<string, string> = {
  welcome: `# Welcome to imp3! 🍃
# A programming language designed to be as friendly as writing English.

say "Welcome to imp3! 🍃"
say "Let's run some code and explore."
`,
  vars: `# Variables & Math
# In imp3, variables are created dynamically when assigned.

x = 10
y = 20
result = x + y

say "x is " + x
say "y is " + y
say "x + y = " + result

# Text and lists
greeting = "Hello"
name = "Ayo"
say greeting + " " + name + ", hope you are having fun!"

# List addition is supported!
items = [1, 2] + [3, 4]
say "Combined list: " + items
`,
  funcs: `# Functions (Single-step)
# Created with the 'make' keyword, functions are simple and clean.
# They automatically return the last evaluated value.

make greet(user) say "Hello, " + user + "! Welcome to the future."

# Let's call the function
greet("Ayo")
greet("learner")
`,
  "funcs-multi": `# Functions (Multi-step)
# imp3 supports multi-step functions using 'then' block syntax.
# Each statement in a block is chained with the 'then' keyword.

make cookPizza(topping) then
  say "Preheating oven... 🔥" then
  say "Adding sauce and cheese... 🧀" then
  say "Adding " + topping + "..." then
  say "Baking pizza... 🍕" then
  say topping + " pizza is ready!"

cookPizza("Pepperoni")
`,
  when: `# Conditionals (when/otherwise)
# Conditionals use 'when' and 'otherwise' instead of 'if' and 'else'.

score = 85
say "Your score: " + score

when score > 80 then
  say "Excellent work! 🌟" then
  say "You passed with honors."
otherwise then
  say "Keep studying! 📚" then
  say "You will get it next time."
`,
  "loop-times": `# Loop Times
# Repeats a block of statements a specified number of times.

loop 3 times then
  say "imp3 is awesome!" then
  say "Running loop block..."

say "Done looping!"
`,
  "loop-list": `# Loop List (go through)
# Iterates through lists using 'go through [list] as [item]'.

friends = ["Ayo", "Sarah", "Tariq"]

go through friends as friend then
  say friend + " is in the group!" then
  say "Let's invite " + friend
`,
  until: `# Until Loop (while)
# The 'until' loop runs as long as the condition is false.
# It stops once the condition evaluates to true.

counter = 1

until counter is 5 then
  say "Counter is: " + counter then
  counter = counter + 1

say "Loop finished! Final counter is: " + counter
`,
  fibonacci: `# Fibonacci Series (Recursive)
# Recursive function execution is fully supported.

make fib(n) 
  when n < 2 n
  otherwise fib(n - 1) + fib(n - 2)
  
say "Fibonacci(1) = " + fib(1)
say "Fibonacci(5) = " + fib(5)
say "Fibonacci(8) = " + fib(8)
`
};

// DOM references
const codeInput = document.getElementById("code-input") as HTMLTextAreaElement;
const exampleSelect = document.getElementById("example-select") as HTMLSelectElement;
const runBtn = document.getElementById("run-btn") as HTMLButtonElement;
const clearBtn = document.getElementById("clear-btn") as HTMLButtonElement;
const lineNumbersContainer = document.getElementById("line-numbers-container") as HTMLDivElement;

const consoleOutputBox = document.getElementById("console-output-box") as HTMLDivElement;
const tokensOutputBox = document.getElementById("tokens-output-box") as HTMLDivElement;
const astOutputBox = document.getElementById("ast-output-box") as HTMLDivElement;

const tabConsole = document.getElementById("tab-console") as HTMLButtonElement;
const tabTokens = document.getElementById("tab-tokens") as HTMLButtonElement;
const tabAST = document.getElementById("tab-ast") as HTMLButtonElement;

const contentConsole = document.getElementById("content-console") as HTMLDivElement;
const contentTokens = document.getElementById("content-tokens") as HTMLDivElement;
const contentAST = document.getElementById("content-ast") as HTMLDivElement;

const statusDot = document.querySelector(".status-dot") as HTMLSpanElement;
const statusText = document.getElementById("status-text") as HTMLSpanElement;

// Initialize editor line numbers
function updateLineNumbers() {
  const lines = codeInput.value.split("\n");
  const count = Math.max(lines.length, 1);
  lineNumbersContainer.innerHTML = Array.from({ length: count }, (_, i) => i + 1).join("<br>");
}

codeInput.addEventListener("input", updateLineNumbers);
codeInput.addEventListener("scroll", () => {
  lineNumbersContainer.scrollTop = codeInput.scrollTop;
});

// Load example code
exampleSelect.addEventListener("change", () => {
  const selected = exampleSelect.value;
  if (EXAMPLES[selected]) {
    codeInput.value = EXAMPLES[selected];
    updateLineNumbers();
  }
});

// Clear editor
clearBtn.addEventListener("change", () => {
  codeInput.value = "";
  updateLineNumbers();
});
clearBtn.onclick = () => {
  codeInput.value = "";
  updateLineNumbers();
};

// Set up tabs switching
const tabs = [
  { btn: tabConsole, content: contentConsole },
  { btn: tabTokens, content: contentTokens },
  { btn: tabAST, content: contentAST }
];

tabs.forEach((tab) => {
  tab.btn.addEventListener("click", () => {
    tabs.forEach((t) => {
      t.btn.classList.remove("active");
      t.btn.setAttribute("aria-selected", "false");
      t.content.classList.remove("active");
    });
    tab.btn.classList.add("active");
    tab.btn.setAttribute("aria-selected", "true");
    tab.content.classList.add("active");
  });
});

// Run imp3 code
runBtn.addEventListener("click", () => {
  const code = codeInput.value;
  if (!code.trim()) {
    consoleOutputBox.innerHTML = '<span class="error-msg">Error: Editor is empty.</span>';
    return;
  }

  // Update status bar
  statusDot.className = "status-dot running";
  statusText.textContent = "Running imp3 code...";
  
  // Clear previous outputs
  consoleOutputBox.innerHTML = "";
  tokensOutputBox.innerHTML = "";
  astOutputBox.innerHTML = "";

  setTimeout(() => {
    try {
      const startTime = performance.now();
      
      // 1. Lexing
      const lexer = new Lexer(code);
      const tokens = lexer.tokenize();
      tokensOutputBox.innerHTML = renderTokens(tokens);

      // 2. Parsing
      const parser = new Parser(tokens);
      const program = parser.parse();
      astOutputBox.innerHTML = renderAST(program);

      // 3. Interpreting
      const printedLines: string[] = [];
      const interpreter = new Interpreter((text) => {
        printedLines.push(escapeHTML(text));
      });
      interpreter.interpret(program);

      const endTime = performance.now();
      const executionTime = (endTime - startTime).toFixed(1);

      // Render execution outputs
      if (printedLines.length === 0) {
        consoleOutputBox.innerHTML = '<span class="system-msg">Program ran successfully with no prints.</span>';
      } else {
        consoleOutputBox.innerHTML = printedLines.map(line => `<div>${line}</div>`).join("");
      }

      // Update status to success
      statusDot.className = "status-dot success";
      statusText.textContent = `Completed in ${executionTime}ms`;

    } catch (err: any) {
      consoleOutputBox.innerHTML = `<span class="error-msg">Error: ${escapeHTML(err.message)}</span>`;
      tokensOutputBox.innerHTML = `<span class="error-msg">Lexer/Parser failed. Check console tab for details.</span>`;
      astOutputBox.innerHTML = `<span class="error-msg">Lexer/Parser failed. Check console tab for details.</span>`;
      
      statusDot.className = "status-dot error";
      statusText.textContent = "Execution failed";
    }
  }, 100); // 100ms lag to show visual "running" state change
});

// Tree visualizer helpers
function renderTokens(tokens: any[]): string {
  return tokens.map(tok => `
    <div class="token-row">
      <span class="token-type">${tok.type}</span>
      <span class="token-lexeme">${escapeHTML(tok.lexeme || `""`)}</span>
      <span class="token-pos">line ${tok.line}, col ${tok.column}</span>
    </div>
  `).join("");
}

function renderAST(node: any): string {
  if (node === null || node === undefined) {
    return '<span class="ast-node-val">null</span>';
  }
  if (typeof node !== "object") {
    if (typeof node === "string") return `<span class="ast-node-val">"${escapeHTML(node)}"</span>`;
    return `<span class="ast-node-val">${node}</span>`;
  }
  
  if (Array.isArray(node)) {
    if (node.length === 0) return '<span class="ast-node-val">[]</span>';
    return `
      <div class="ast-node">
        <span class="ast-node-header">Array (${node.length} items)</span>
        <div class="ast-node-body">
          ${node.map((x, i) => `<div><span class="ast-node-prop">[${i}]:</span> ${renderAST(x)}</div>`).join("")}
        </div>
      </div>
    `;
  }

  let html = `<div class="ast-node">`;
  if (node.type) {
    html += `<span class="ast-node-header">${node.type}</span>`;
  }
  
  html += `<div class="ast-node-body">`;
  for (const key in node) {
    if (key === "type") continue;
    html += `<div><span class="ast-node-prop">${key}:</span> ${renderAST(node[key])}</div>`;
  }
  html += `</div></div>`;
  return html;
}

function escapeHTML(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Load default welcome example
codeInput.value = EXAMPLES.welcome;
updateLineNumbers();
