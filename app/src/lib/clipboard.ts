// Copy text to the clipboard; returns false if the browser refuses (caller shows the text instead).
// Owner: frontend-developer · Requirements: A4, A6
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
