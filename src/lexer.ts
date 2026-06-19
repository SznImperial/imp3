export const TokenType = {
  // Keywords
  MAKE: "MAKE",
  SAY: "SAY",
  THEN: "THEN",
  WHEN: "WHEN",
  OTHERWISE: "OTHERWISE",
  LOOP: "LOOP",
  TIMES: "TIMES",
  GO: "GO",
  THROUGH: "THROUGH",
  AS: "AS",
  UNTIL: "UNTIL",
  
  // Literals
  NUMBER: "NUMBER",
  STRING: "STRING",
  BOOLEAN: "BOOLEAN",
  IDENTIFIER: "IDENTIFIER",
  
  // Operators
  EQUALS: "EQUALS", // =
  PLUS: "PLUS",     // +
  MINUS: "MINUS",   // -
  STAR: "STAR",     // *
  SLASH: "SLASH",   // /
  GREATER: "GREATER", // >
  LESS: "LESS",     // <
  IS: "IS",         // is (equality)
  
  // Punctuation
  LPAREN: "LPAREN",   // (
  RPAREN: "RPAREN",   // )
  LBRACKET: "LBRACKET", // [
  RBRACKET: "RBRACKET", // ]
  COMMA: "COMMA",     // ,
  
  // Special
  EOF: "EOF",
  NEWLINE: "NEWLINE"
} as const;

export type TokenType = typeof TokenType[keyof typeof TokenType];

export interface Token {
  type: TokenType;
  lexeme: string;
  value: any;
  line: number;
  column: number;
}

const KEYWORDS: Record<string, TokenType> = {
  make: TokenType.MAKE,
  say: TokenType.SAY,
  then: TokenType.THEN,
  when: TokenType.WHEN,
  otherwise: TokenType.OTHERWISE,
  loop: TokenType.LOOP,
  times: TokenType.TIMES,
  go: TokenType.GO,
  through: TokenType.THROUGH,
  as: TokenType.AS,
  until: TokenType.UNTIL,
  is: TokenType.IS,
  true: TokenType.BOOLEAN,
  false: TokenType.BOOLEAN,
};

export class Lexer {
  private source: string;
  private tokens: Token[] = [];
  private start = 0;
  private current = 0;
  private line = 1;
  private column = 1;

  constructor(source: string) {
    this.source = source;
  }

  tokenize(): Token[] {
    while (!this.isAtEnd()) {
      this.start = this.current;
      this.scanToken();
    }

    this.tokens.push({
      type: TokenType.EOF,
      lexeme: "",
      value: null,
      line: this.line,
      column: this.column,
    });
    return this.tokens;
  }

  private scanToken() {
    const c = this.advance();
    switch (c) {
      case "(":
        this.addToken(TokenType.LPAREN);
        break;
      case ")":
        this.addToken(TokenType.RPAREN);
        break;
      case "[":
        this.addToken(TokenType.LBRACKET);
        break;
      case "]":
        this.addToken(TokenType.RBRACKET);
        break;
      case ",":
        this.addToken(TokenType.COMMA);
        break;
      case "+":
        this.addToken(TokenType.PLUS);
        break;
      case "-":
        this.addToken(TokenType.MINUS);
        break;
      case "*":
        this.addToken(TokenType.STAR);
        break;
      case "/":
        this.addToken(TokenType.SLASH);
        break;
      case "=":
        this.addToken(TokenType.EQUALS);
        break;
      case ">":
        this.addToken(TokenType.GREATER);
        break;
      case "<":
        this.addToken(TokenType.LESS);
        break;
      case "#":
        // A comment goes until the end of the line
        while (this.peek() !== "\n" && !this.isAtEnd()) {
          this.advance();
        }
        break;
      case " ":
      case "\r":
      case "\t":
        // Ignore whitespace
        break;
      case "\n":
        this.line++;
        this.column = 1;
        break;
      case '"':
        this.string();
        break;
      default:
        if (this.isDigit(c)) {
          this.number();
        } else if (this.isAlpha(c)) {
          this.identifier();
        } else {
          throw new Error(`Unexpected character '${c}' at line ${this.line}, col ${this.column}`);
        }
        break;
    }
  }

  private advance(): string {
    const char = this.source[this.current++];
    this.column++;
    return char;
  }

  private peek(): string {
    if (this.isAtEnd()) return "\0";
    return this.source[this.current];
  }

  private peekNext(): string {
    if (this.current + 1 >= this.source.length) return "\0";
    return this.source[this.current + 1];
  }

  private isAtEnd(): boolean {
    return this.current >= this.source.length;
  }

  private isDigit(c: string): boolean {
    return c >= "0" && c <= "9";
  }

  private isAlpha(c: string): boolean {
    return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_";
  }

  private isAlphaNumeric(c: string): boolean {
    return this.isAlpha(c) || this.isDigit(c);
  }

  private addToken(type: TokenType, value: any = null) {
    const lexeme = this.source.substring(this.start, this.current);
    this.tokens.push({
      type,
      lexeme,
      value,
      line: this.line,
      column: this.column - lexeme.length,
    });
  }

  private string() {
    const startLine = this.line;
    const startCol = this.column - 1;
    let value = "";

    while (this.peek() !== '"' && !this.isAtEnd()) {
      if (this.peek() === "\n") {
        this.line++;
        this.column = 1;
      }
      
      const c = this.advance();
      if (c === "\\" && this.peek() === '"') {
        value += this.advance(); // escaped quote
      } else {
        value += c;
      }
    }

    if (this.isAtEnd()) {
      throw new Error(`Unterminated string starting at line ${startLine}, col ${startCol}`);
    }

    // The closing "
    this.advance();
    this.tokens.push({
      type: TokenType.STRING,
      lexeme: this.source.substring(this.start, this.current),
      value,
      line: startLine,
      column: startCol,
    });
  }

  private number() {
    while (this.isDigit(this.peek())) {
      this.advance();
    }

    // Look for a fractional part
    if (this.peek() === "." && this.isDigit(this.peekNext())) {
      // Consume the "."
      this.advance();

      while (this.isDigit(this.peek())) {
        this.advance();
      }
    }

    const lexeme = this.source.substring(this.start, this.current);
    this.tokens.push({
      type: TokenType.NUMBER,
      lexeme,
      value: parseFloat(lexeme),
      line: this.line,
      column: this.column - lexeme.length,
    });
  }

  private identifier() {
    while (this.isAlphaNumeric(this.peek())) {
      this.advance();
    }

    const text = this.source.substring(this.start, this.current);
    let type = KEYWORDS[text];
    let value: any = null;

    if (type === undefined) {
      type = TokenType.IDENTIFIER;
    } else if (type === TokenType.BOOLEAN) {
      value = text === "true";
    }

    this.tokens.push({
      type,
      lexeme: text,
      value,
      line: this.line,
      column: this.column - text.length,
    });
  }
}
