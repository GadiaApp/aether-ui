/** A stylesheet that a test loads as a text, to measure what it lays out */
declare module '*.css' {
  const text: string;
  export default text;
}
