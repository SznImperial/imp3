import * as fs from "fs";
import * as readline from "readline";
import { Lexer } from "./lexer";
import { Parser } from "./parser";
import { Interpreter } from "./interpreter";

const version = "1.0.0";

function main() {
  const args = process.argv.slice(2);

  if (args.length > 1) {
    console.log("Usage: imp3 [file.imp3]");
    process.exit(64);
  } else if (args.length === 1) {
    runFile(args[0]);
  } else {
    runPrompt();
  }
}

function runFile(path: string) {
  if (!fs.existsSync(path)) {
    console.error(`Error: File '${path}' not found.`);
    process.exit(1);
  }

  const source = fs.readFileSync(path, "utf-8");
  try {
    run(source);
  } catch (err) {
    process.exit(70);
  }
}

function runPrompt() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "imp3> ",
  });

  console.log(`imp3 Programming Language v${version}`);
  console.log("Type code and press Enter. Type 'exit' to quit.\n");
  rl.prompt();

  // Create a persistent interpreter instance so state carries over
  const interpreter = new Interpreter((text) => console.log(text));

  rl.on("line", (line: string) => {
    const trimmed = line.trim();
    if (trimmed === "exit" || trimmed === "quit") {
      rl.close();
      return;
    }

    if (trimmed !== "") {
      try {
        const lexer = new Lexer(line);
        const tokens = lexer.tokenize();
        const parser = new Parser(tokens);
        const program = parser.parse();
        
        const result = interpreter.interpret(program);
        if (result !== null && result !== undefined) {
          // If it was just an expression, print the evaluated result
          if (program.statements.length === 1 && program.statements[0].type === "ExprStmt") {
            console.log(result);
          }
        }
      } catch (err: any) {
        console.error(`Error: ${err.message}`);
      }
    }
    rl.prompt();
  });

  rl.on("close", () => {
    console.log("\nGoodbye!");
    process.exit(0);
  });
}

function run(source: string) {
  const lexer = new Lexer(source);
  const tokens = lexer.tokenize();
  const parser = new Parser(tokens);
  const program = parser.parse();
  const interpreter = new Interpreter((text) => console.log(text));
  interpreter.interpret(program);
}

main();
