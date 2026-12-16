
export interface AIProvider {
  readonly name: string;

  generate(
    prompt: string,
    format?: "json"
  ): Promise<string>;
}
