/**
 * Local modification: lets a host page (the Artifact build) map asset paths to blob: URLs.
 * Without such a host it returns the path unchanged, so normal builds are unaffected.
 */
export default function asset(path: string): string {
    return (globalThis as { __kaetramAsset?: (p: string) => string }).__kaetramAsset?.(path) ?? path;
}
