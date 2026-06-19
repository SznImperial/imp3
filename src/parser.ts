import { TokenType } from "./lexer";
import type { Token } from "./lexer";

// AST Node structures
export type ASTNode = Stmt | Expr;

export type Stmt =
  | Program
  | VarAssignStmt
  | SayStmt
  | FuncDefStmt
  | WhenStmt
  | LoopTimesStmt
  | LoopListStmt
  | UntilStmt
  | BlockStmt
  | ExprStmt;

export type Expr =
  | BinaryExpr
  | CallExpr
  | VarExpr
  | LiteralExpr
  | ArrayLiteralExpr;

export interface Program {
  type: "Program";
  statements: Stmt[];
}

export interface VarAssignStmt {
  type: "VarAssignStmt";
  name: string;
  value: Expr;
}

export interface SayStmt {
  type: "SayStmt";
  expr: Expr;
}

export interface FuncDefStmt {
  type: "FuncDefStmt";
  name: string;
  parameters: string[];
  body: Stmt;
}

export interface WhenStmt {
  type: "WhenStmt";
  condition: Expr;
  thenBranch: Stmt;
  elseBranch?: Stmt;
}

export interface LoopTimesStmt {
  type: "LoopTimesStmt";
  count: Expr;
  body: Stmt;
}

export interface LoopListStmt {
  type: "LoopListStmt";
  list: Expr;
  itemVar: string;
  body: Stmt;
}

export interface UntilStmt {
  type: "UntilStmt";
  condition: Expr;
  body: Stmt;
}

export interface BlockStmt {
  type: "BlockStmt";
  statements: Stmt[];
}

export interface ExprStmt {
  type: "ExprStmt";
  expr: Expr;
}

export interface BinaryExpr {
  type: "BinaryExpr";
  left: Expr;
  operator: Token;
  right: Expr;
}

export interface CallExpr {
  type: "CallExpr";
  callee: Expr;
  args: Expr[];
}

export interface VarExpr {
  type: "VarExpr";
  name: string;
}

export interface LiteralExpr {
  type: "LiteralExpr";
  value: any;
}

export interface ArrayLiteralExpr {
  type: "ArrayLiteralExpr";
  elements: Expr[];
}

export class Parser {
  private tokens: Token[];
  private current = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): Program {
    const statements: Stmt[] = [];
    while (!this.isAtEnd()) {
      statements.push(this.statement());
    }
    return { type: "Program", statements };
  }

  private statement(): Stmt {
    if (this.match(TokenType.SAY)) {
      return this.sayStatement();
    }
    if (this.match(TokenType.MAKE)) {
      return this.funcDefStatement();
    }
    if (this.match(TokenType.WHEN)) {
      return this.whenStatement();
    }
    if (this.match(TokenType.LOOP)) {
      return this.loopTimesStatement();
    }
    if (this.match(TokenType.GO)) {
      return this.loopListStatement();
    }
    if (this.match(TokenType.UNTIL)) {
      return this.untilStatement();
    }
    
    // Check for variable assignment: identifier "=" expression
    if (this.check(TokenType.IDENTIFIER) && this.checkNext(TokenType.EQUALS)) {
      return this.varAssignStatement();
    }

    return this.expressionStatement();
  }

  private sayStatement(): SayStmt {
    const expr = this.expression();
    return { type: "SayStmt", expr };
  }

  private varAssignStatement(): VarAssignStmt {
    const nameToken = this.consume(TokenType.IDENTIFIER, "Expect variable name.");
    this.consume(TokenType.EQUALS, "Expect '=' after variable name.");
    const value = this.expression();
    return { type: "VarAssignStmt", name: nameToken.lexeme, value };
  }

  private funcDefStatement(): FuncDefStmt {
    const nameToken = this.consume(TokenType.IDENTIFIER, "Expect function name.");
    this.consume(TokenType.LPAREN, "Expect '(' after function name.");
    const parameters: string[] = [];
    
    if (!this.check(TokenType.RPAREN)) {
      do {
        const param = this.consume(TokenType.IDENTIFIER, "Expect parameter name.");
        parameters.push(param.lexeme);
      } while (this.match(TokenType.COMMA));
    }
    this.consume(TokenType.RPAREN, "Expect ')' after parameters.");
    
    const body = this.blockOrStmt();
    return {
      type: "FuncDefStmt",
      name: nameToken.lexeme,
      parameters,
      body
    };
  }

  private whenStatement(): WhenStmt {
    const condition = this.expression();
    const thenBranch = this.blockOrStmt();
    
    let elseBranch: Stmt | undefined;
    if (this.match(TokenType.OTHERWISE)) {
      elseBranch = this.blockOrStmt();
    }

    return {
      type: "WhenStmt",
      condition,
      thenBranch,
      elseBranch
    };
  }

  private loopTimesStatement(): LoopTimesStmt {
    const count = this.expression();
    this.consume(TokenType.TIMES, "Expect 'times' after count in loop statement.");
    const body = this.blockOrStmt();
    return { type: "LoopTimesStmt", count, body };
  }

  private loopListStatement(): LoopListStmt {
    this.consume(TokenType.THROUGH, "Expect 'through' after 'go'.");
    const list = this.expression();
    this.consume(TokenType.AS, "Expect 'as' after list in go-through loop.");
    const itemVarToken = this.consume(TokenType.IDENTIFIER, "Expect variable name for loop item.");
    const body = this.blockOrStmt();
    
    return {
      type: "LoopListStmt",
      list,
      itemVar: itemVarToken.lexeme,
      body
    };
  }

  private untilStatement(): UntilStmt {
    const condition = this.expression();
    const body = this.blockOrStmt();
    return { type: "UntilStmt", condition, body };
  }

  private expressionStatement(): ExprStmt {
    const expr = this.expression();
    return { type: "ExprStmt", expr };
  }

  private blockOrStmt(): Stmt {
    if (this.match(TokenType.THEN)) {
      const statements: Stmt[] = [];
      // The first statement in the block
      statements.push(this.statement());
      
      // Subsequent statements separated by 'then'
      while (this.match(TokenType.THEN)) {
        statements.push(this.statement());
      }
      return { type: "BlockStmt", statements };
    }
    
    return this.statement();
  }

  private expression(): Expr {
    return this.comparison();
  }

  private comparison(): Expr {
    let expr = this.addition();

    while (this.match(TokenType.GREATER, TokenType.LESS, TokenType.IS)) {
      const operator = this.previous();
      const right = this.addition();
      expr = { type: "BinaryExpr", left: expr, operator, right };
    }

    return expr;
  }

  private addition(): Expr {
    let expr = this.multiplication();

    while (this.match(TokenType.PLUS, TokenType.MINUS)) {
      const operator = this.previous();
      const right = this.multiplication();
      expr = { type: "BinaryExpr", left: expr, operator, right };
    }

    return expr;
  }

  private multiplication(): Expr {
    let expr = this.call();

    while (this.match(TokenType.STAR, TokenType.SLASH)) {
      const operator = this.previous();
      const right = this.call();
      expr = { type: "BinaryExpr", left: expr, operator, right };
    }

    return expr;
  }

  private call(): Expr {
    let expr = this.primary();

    while (true) {
      if (this.match(TokenType.LPAREN)) {
        expr = this.finishCall(expr);
      } else {
        break;
      }
    }

    return expr;
  }

  private finishCall(callee: Expr): CallExpr {
    const args: Expr[] = [];
    if (!this.check(TokenType.RPAREN)) {
      do {
        args.push(this.expression());
      } while (this.match(TokenType.COMMA));
    }

    this.consume(TokenType.RPAREN, "Expect ')' after arguments.");
    return { type: "CallExpr", callee, args };
  }

  private primary(): Expr {
    if (this.match(TokenType.BOOLEAN)) {
      return { type: "LiteralExpr", value: this.previous().value };
    }
    if (this.match(TokenType.NUMBER)) {
      return { type: "LiteralExpr", value: this.previous().value };
    }
    if (this.match(TokenType.STRING)) {
      return { type: "LiteralExpr", value: this.previous().value };
    }
    if (this.match(TokenType.IDENTIFIER)) {
      return { type: "VarExpr", name: this.previous().lexeme };
    }
    if (this.match(TokenType.LPAREN)) {
      const expr = this.expression();
      this.consume(TokenType.RPAREN, "Expect ')' after expression.");
      return expr;
    }
    if (this.match(TokenType.LBRACKET)) {
      const elements: Expr[] = [];
      if (!this.check(TokenType.RBRACKET)) {
        do {
          elements.push(this.expression());
        } while (this.match(TokenType.COMMA));
      }
      this.consume(TokenType.RBRACKET, "Expect ']' after list elements.");
      return { type: "ArrayLiteralExpr", elements };
    }

    throw new Error(`Expect expression at line ${this.peek().line}, col ${this.peek().column}`);
  }

  private match(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  private consume(type: TokenType, message: string): Token {
    if (this.check(type)) return this.advance();
    const token = this.peek();
    throw new Error(`${message} Found '${token.lexeme || token.type}' at line ${token.line}, col ${token.column}`);
  }

  private check(type: TokenType): boolean {
    if (this.isAtEnd()) return false;
    return this.peek().type === type;
  }

  private checkNext(type: TokenType): boolean {
    if (this.isAtEnd()) return false;
    if (this.tokens[this.current].type === TokenType.EOF) return false;
    return this.tokens[this.current + 1].type === type;
  }

  private advance(): Token {
    if (!this.isAtEnd()) this.current++;
    return this.previous();
  }

  private isAtEnd(): boolean {
    return this.peek().type === TokenType.EOF;
  }

  private peek(): Token {
    return this.tokens[this.current];
  }

  private previous(): Token {
    return this.tokens[this.current - 1];
  }
}
