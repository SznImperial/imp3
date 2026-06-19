import { TokenType } from "./lexer";
import type { Token } from "./lexer";
import type { Stmt, Expr, Program } from "./parser";
import { Environment } from "./environment";

export class Imp3Function {
  name: string;
  parameters: string[];
  body: Stmt;
  closure: Environment;

  constructor(name: string, parameters: string[], body: Stmt, closure: Environment) {
    this.name = name;
    this.parameters = parameters;
    this.body = body;
    this.closure = closure;
  }

  call(interpreter: Interpreter, args: any[]): any {
    const env = new Environment(this.closure);
    
    // Map parameters to arguments. Extra params get null, missing args get null.
    for (let i = 0; i < this.parameters.length; i++) {
      env.define(this.parameters[i], args[i] !== undefined ? args[i] : null);
    }

    return interpreter.executeWithEnv(this.body, env);
  }

  toString(): string {
    return `<function ${this.name}(${this.parameters.join(", ")})>`;
  }
}

export type PrintCallback = (text: string) => void;

export class Interpreter {
  private globalEnv = new Environment();
  private currentEnv: Environment = this.globalEnv;
  private onPrint: PrintCallback;

  constructor(onPrint: PrintCallback = (t) => console.log(t)) {
    this.onPrint = onPrint;
  }

  interpret(program: Program): any {
    let lastValue: any = null;
    try {
      for (const statement of program.statements) {
        lastValue = this.execute(statement);
      }
    } catch (err: any) {
      this.onPrint(`Runtime Error: ${err.message}`);
      throw err;
    }
    return lastValue;
  }

  executeWithEnv(stmt: Stmt, env: Environment): any {
    const previousEnv = this.currentEnv;
    try {
      this.currentEnv = env;
      return this.execute(stmt);
    } finally {
      this.currentEnv = previousEnv;
    }
  }

  private execute(stmt: Stmt): any {
    switch (stmt.type) {
      case "Program":
        let programVal: any = null;
        for (const s of stmt.statements) {
          programVal = this.execute(s);
        }
        return programVal;

      case "VarAssignStmt": {
        const val = this.evaluate(stmt.value);
        this.currentEnv.assign(stmt.name, val);
        return val;
      }

      case "SayStmt": {
        const val = this.evaluate(stmt.expr);
        this.onPrint(this.stringify(val));
        return null;
      }

      case "FuncDefStmt": {
        const fn = new Imp3Function(stmt.name, stmt.parameters, stmt.body, this.currentEnv);
        this.currentEnv.define(stmt.name, fn);
        return fn;
      }

      case "WhenStmt": {
        const condition = this.evaluate(stmt.condition);
        if (this.isTruthy(condition)) {
          return this.execute(stmt.thenBranch);
        } else if (stmt.elseBranch) {
          return this.execute(stmt.elseBranch);
        }
        return null;
      }

      case "LoopTimesStmt": {
        const countVal = this.evaluate(stmt.count);
        if (typeof countVal !== "number") {
          throw new Error("Loop count must be a number.");
        }
        let lastVal: any = null;
        for (let i = 0; i < countVal; i++) {
          lastVal = this.execute(stmt.body);
        }
        return lastVal;
      }

      case "LoopListStmt": {
        const listVal = this.evaluate(stmt.list);
        if (!Array.isArray(listVal)) {
          throw new Error("Can only loop through a list.");
        }
        let lastVal: any = null;
        for (const item of listVal) {
          // Each iteration gets a sub-environment to avoid leak
          const loopEnv = new Environment(this.currentEnv);
          loopEnv.define(stmt.itemVar, item);
          lastVal = this.executeWithEnv(stmt.body, loopEnv);
        }
        return lastVal;
      }

      case "UntilStmt": {
        let lastVal: any = null;
        // Repeat until the condition becomes truthy (runs while falsy)
        while (!this.isTruthy(this.evaluate(stmt.condition))) {
          lastVal = this.execute(stmt.body);
        }
        return lastVal;
      }

      case "BlockStmt": {
        let lastVal: any = null;
        for (const s of stmt.statements) {
          lastVal = this.execute(s);
        }
        return lastVal;
      }

      case "ExprStmt":
        return this.evaluate(stmt.expr);

      default:
        throw new Error(`Unknown statement type: ${(stmt as any).type}`);
    }
  }

  private evaluate(expr: Expr): any {
    switch (expr.type) {
      case "LiteralExpr":
        return expr.value;

      case "ArrayLiteralExpr":
        return expr.elements.map((el) => this.evaluate(el));

      case "VarExpr":
        return this.currentEnv.get(expr.name);

      case "CallExpr": {
        const callee = this.evaluate(expr.callee);
        const args = expr.args.map((arg) => this.evaluate(arg));

        if (!(callee instanceof Imp3Function)) {
          throw new Error("Can only call functions.");
        }

        return callee.call(this, args);
      }

      case "BinaryExpr": {
        const left = this.evaluate(expr.left);
        const right = this.evaluate(expr.right);

        switch (expr.operator.type) {
          case TokenType.PLUS:
            if (typeof left === "string" || typeof right === "string") {
              return this.stringify(left) + this.stringify(right);
            }
            if (typeof left === "number" && typeof right === "number") {
              return left + right;
            }
            if (Array.isArray(left) && Array.isArray(right)) {
              return [...left, ...right];
            }
            throw new Error(`Operands for '+' must be numbers, strings, or lists. Got ${typeof left} and ${typeof right}`);

          case TokenType.MINUS:
            this.checkNumberOperands(expr.operator, left, right);
            return left - right;

          case TokenType.STAR:
            this.checkNumberOperands(expr.operator, left, right);
            return left * right;

          case TokenType.SLASH:
            this.checkNumberOperands(expr.operator, left, right);
            if (right === 0) {
              throw new Error("Division by zero error.");
            }
            return left / right;

          case TokenType.GREATER:
            return left > right;

          case TokenType.LESS:
            return left < right;

          case TokenType.IS:
            return this.isEqual(left, right);

          default:
            throw new Error(`Unknown operator: ${expr.operator.lexeme}`);
        }
      }

      default:
        throw new Error(`Unknown expression type: ${(expr as any).type}`);
    }
  }

  private checkNumberOperands(operator: Token, left: any, right: any) {
    if (typeof left === "number" && typeof right === "number") return;
    throw new Error(`Operands for '${operator.lexeme}' must be numbers. Got ${typeof left} and ${typeof right}`);
  }

  private isTruthy(val: any): boolean {
    if (val === null || val === undefined) return false;
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val !== 0;
    if (typeof val === "string") return val.length > 0;
    return true;
  }

  private isEqual(a: any, b: any): boolean {
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!this.isEqual(a[i], b[i])) return false;
      }
      return true;
    }
    return a === b;
  }

  private stringify(val: any): string {
    if (val === null || val === undefined) return "nothing";
    if (typeof val === "boolean") return val ? "true" : "false";
    if (Array.isArray(val)) {
      return "[" + val.map((x) => this.stringify(x)).join(", ") + "]";
    }
    if (val instanceof Imp3Function) {
      return val.toString();
    }
    return val.toString();
  }
}
