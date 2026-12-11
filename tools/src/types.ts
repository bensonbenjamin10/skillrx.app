export interface SourceFile {
  /** repo-relative, forward slashes */
  path: string;
  text: string;
}

export interface Violation {
  rule: string;
  path: string;
  message: string;
}
