# 🍃 imp3 Programming Language

Welcome to **imp3**, the most beginner-friendly programming language known to man. 

imp3 was designed from the ground up to read like natural English, completely removing boilerplate code, semicolons, brackets, and confusing indentation rules. Instead, it introduces a clean, conversational vocabulary (`say`, `make`, `when`, `loop`, `until`) and a unique, elegant way to group statements using the **`then`** keyword.

This README is a complete, crumb-by-crumb guide to imp3—from writing your first line of code to understanding how its compiler pipeline (Lexer, Parser, and Interpreter) works under the hood.

---

## 🚀 Getting Started

imp3 is written in TypeScript and runs on Node.js. It features a command-line interface (CLI) with an interactive REPL, an automated test suite, and a beautiful web playground.

### Installation
Ensure you have [Node.js](https://nodejs.org/) installed.
1. Extract or clone this workspace.
2. In your terminal, run:
   ```bash
   npm install
   ```

### Running the Web Playground
imp3 comes with a premium, glassmorphic web-based IDE where you can write code, see live output, and inspect the Token Stream and Abstract Syntax Tree (AST) in real-time.
To start the development server:
```bash
npm run dev
```
Open the printed local URL (usually `http://localhost:5173`) in your browser to start playing!

### Running the CLI & REPL
You can run imp3 programs directly from your terminal:
- **Interactive REPL (interactive prompt)**:
  ```bash
  npm run imp3
  ```
  This launches a session where you can type code line-by-line:
  ```text
  imp3 Programming Language v1.0.0
  Type code and press Enter. Type 'exit' to quit.
  
  imp3> x = 5
  imp3> say x + 3
  8
  ```
- **Execute an imp3 File**:
  ```bash
  npm run imp3 path/to/file.imp3
  ```

### Running Tests
To run the automated validation suite:
```bash
npm run test
```

---

## 📖 Complete Language Tutorial

Let's explore every feature of imp3, step-by-step.

### 1. Comments
Comments are notes written for humans. The computer ignores them. In imp3, comments start with a hash symbol (`#`):
```text
# This is a comment. imp3 will ignore it!
# You can use comments to explain your code.
```

---

### 2. Variables & Math
Variables are containers that store information. In imp3, you don't need to specify a data type (like `int` or `string`) or use keywords like `let` or `var`. Just type the name of the variable, an equals sign (`=`), and the value:
```text
age = 16
name = "Ayo"
isStudent = true
```
imp3 supports standard arithmetic operators: `+` (addition), `-` (subtraction), `*` (multiplication), and `/` (division).
```text
result = 10 + 5 * 2   # Performs multiplication first: 10 + 10 = 20
say result
```
*Note: division by zero is handled safely and will trigger a clear runtime error.*

---

### 3. Printing Output (`say`)
To display text or values to the screen, use the `say` command:
```text
say "Hello World!"
say 42
```
You can combine (concatenate) text and numbers together using the `+` operator. imp3 will automatically convert the number to text:
```text
x = 5
say "The value of x is " + x   # Outputs: "The value of x is 5"
```

---

### 4. Code Blocks and the `then` Keyword
Unlike languages like JavaScript or Python that use curly braces `{}` or tab indentation to group lines of code, imp3 uses a revolutionary **`then`** block system.

- **Single-step actions**: If a loop, function, or condition has only one action, you write it directly:
  ```text
  loop 3 times say "hello"
  ```
- **Multi-step actions (Blocks)**: If you want to run multiple actions, you start the block with `then` and chain every subsequent statement with `then`:
  ```text
  loop 3 times then say "Hello" then say "Goodbye"
  ```
This makes imp3 incredibly readable as a single line, or you can format it across multiple lines:
```text
loop 3 times then
  say "First step" then
  say "Second step" then
  say "Third step"
```

---

### 5. Conditionals (`when` & `otherwise`)
To make decisions, use `when` and `otherwise` (instead of `if` and `else`):
```text
score = 85

when score > 80 say "Passed with flying colors! 🏆"
otherwise say "Keep studying! 📚"
```
For multiple statements in a branch, chain them with `then`:
```text
when score > 80 then
  say "Excellent!" then
  say "You got an A!"
otherwise then
  say "Study harder!" then
  say "You can do it!"
```
imp3 uses `is` as the equality comparison operator:
```text
x = 10
when x is 10 say "x is indeed ten!"
```

---

### 6. Loops
imp3 supports three extremely friendly types of loops:

#### A. Loop Times (Count Loop)
Repeats an action a specific number of times:
```text
loop 5 times say "yo"
```
Or with multiple statements:
```text
loop 3 times then
  say "Tick" then
  say "Tock"
```

#### B. Go Through (List Loop)
Iterates through every element in a list/array:
```text
friends = ["Ayo", "Sarah", "Tariq"]

go through friends as friend then
  say "Hey " + friend then
  say "Hope you are well!"
```

#### C. Until Loop (Condition Loop / While)
Runs **as long as** a condition is false. Once the condition becomes true, the loop stops.
```text
counter = 1

until counter is 5 then
  say "Counter: " + counter then
  counter = counter + 1
```
*In the example above, the loop checks if `counter is 5`. It is not (it is 1), so it runs the body, incrementing `counter`. It repeats this until `counter` becomes 5, at which point the loop immediately terminates.*

---

### 7. Lists (Arrays)
imp3 has built-in support for lists of values, which are created using square brackets `[...]`:
```text
fruits = ["apple", "banana", "cherry"]
```
You can join (concatenate) lists together using the `+` operator:
```text
numbers = [1, 2] + [3, 4]
say numbers    # Outputs: [1, 2, 3, 4]
```

---

### 8. Functions (`make`)
Functions are reusable blocks of code. You define them using the `make` keyword.

#### Simple Functions:
```text
make greet(name) say "Hello " + name

greet("Ayo")    # Outputs: "Hello Ayo"
```

#### Multi-step Functions:
```text
make makeBreakfast(food, drink) then
  say "Cooking " + food + "... 🍳" then
  say "Pouring " + drink + "... ☕" then
  say "Breakfast is served!"

makeBreakfast("eggs", "coffee")
```

#### Implicit Returns (No return keyword needed!):
In imp3, **functions automatically return the value of the last statement executed inside them**. This is a powerful, advanced concept made simple.
```text
make add(a, b) a + b

sum = add(5, 7)
say sum    # Outputs: 12
```
Recursion is also fully supported! Here is a recursive Fibonacci function:
```text
make fib(n) 
  when n < 2 n
  otherwise fib(n - 1) + fib(n - 2)

say fib(6)    # Outputs: 8
```

---

## 🛠️ The Architecture: Under the Hood

When you click "Run Code" in the playground or run a file in the CLI, imp3 executes a 4-step pipeline:

```
[ Raw Source Code ]
        │
        ▼ (Lexer / Tokenizer)
[ Stream of Tokens ]
        │
        ▼ (Parser)
[ Abstract Syntax Tree (AST) ]
        │
        ▼ (Interpreter / Environments)
[ Screen Output / Evaluation ]
```

### 1. The Lexer (`src/lexer.ts`)
The Lexer takes the raw source string and breaks it down into small grammatical units called **Tokens**.
For example, if you write `x = 5`, the Lexer generates:
1. A token of type `IDENTIFIER` with the text `"x"`
2. A token of type `EQUALS` with the text `"="`
3. A token of type `NUMBER` with the numeric value `5`

It ignores spaces, tabs, and comments (`#`).

### 2. The Parser (`src/parser.ts`)
The Parser reads the tokens and groups them into a tree structure called the **Abstract Syntax Tree (AST)**. This represents the grammatical meaning of the code.
imp3 uses a **Recursive Descent Parser** with operator precedence:
- It ensures math is evaluated in the correct order (`*` and `/` before `+` and `-`).
- It parses `then` blocks by reading statements separated by `then` and packing them into a single `BlockStmt` node.

### 3. The Environment (`src/environment.ts`)
The Environment is a lookup table that maps variable/function names to their actual values in memory.
imp3 supports **Lexical Scoping**:
- When you define a variable inside a function, it resides in a local environment.
- When the function finishes, that local environment is discarded.
- Outer scopes (parent scopes) are checked if a variable is not found locally.
- Lexical scoping prevents functions from accidentally overwriting variables defined in other parts of your code.

### 4. The Interpreter (`src/interpreter.ts`)
The Interpreter traverses the AST and executes each node:
- For a `SayStmt`, it evaluates the inner expression and calls the output console.
- For a `LoopTimesStmt`, it runs a standard loop in JavaScript/TypeScript.
- For a `CallExpr`, it creates a new `Environment` mapping parameter names to arguments, and evaluates the body of the function.

---

## 🍃 imp3 Design Philosophy

imp3 is built on three core educational principles:
1. **Low Cognitive Load**: No syntax noise. No semicolons, no braces, no explicit type declarations.
2. **Conversational Rhythm**: Keywords read like sentences. `make greet(name) say "Hello"` reads like: *"make a greet function with name that says Hello."*
3. **Inspectability**: By providing the AST and Token view inside the Web Playground, imp3 helps students peek behind the curtain and demystify how programming languages are created.
