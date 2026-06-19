export class Environment {
  private values: Map<string, any> = new Map();
  private parent?: Environment;

  constructor(parent?: Environment) {
    this.parent = parent;
  }

  // Define a variable in the current scope
  define(name: string, value: any): void {
    this.values.set(name, value);
  }

  // Get a variable's value from the closest scope
  get(name: string): any {
    if (this.values.has(name)) {
      return this.values.get(name);
    }

    if (this.parent) {
      return this.parent.get(name);
    }

    throw new Error(`Runtime Error: Variable '${name}' is not defined.`);
  }

  // Assign a value to an existing variable in the scope chain,
  // or define it in the current scope if it doesn't exist anywhere.
  assign(name: string, value: any): void {
    if (this.values.has(name)) {
      this.values.set(name, value);
      return;
    }

    if (this.parent && this.parent.has(name)) {
      this.parent.assign(name, value);
      return;
    }

    // Default to defining in the current scope if not found anywhere
    this.define(name, value);
  }

  // Helper to check if variable exists in the scope chain
  has(name: string): boolean {
    if (this.values.has(name)) {
      return true;
    }
    if (this.parent) {
      return this.parent.has(name);
    }
    return false;
  }
}
