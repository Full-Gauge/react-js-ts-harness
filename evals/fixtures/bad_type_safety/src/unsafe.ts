export function parseUnsafe(payload: any): string {
  return (payload as any).name;
}
