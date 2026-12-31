/** Demo switch text for a state key: "noImage" reads "No image". */
export function stateLabel(state: string): string {
  const words = state.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
