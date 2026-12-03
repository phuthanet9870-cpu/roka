// Console-only replacement for packages/common/util/log.ts (the original writes log files with node:fs).
class Log {
    private p(level: string, data: unknown[]) { console.debug(`[${level}]`, ...data); }
    public info(...d: unknown[]) { this.p('INFO', d); }
    public debug(...d: unknown[]) { this.p('DEBUG', d); }
    public warning(...d: unknown[]) { console.warn('[WARN]', ...d); }
    public error(...d: unknown[]) { console.error('[ERROR]', ...d); }
    public critical(...d: unknown[]) { console.error('[CRITICAL]', ...d); }
    public assert(a: boolean, ...d: unknown[]) { if (!a) console.error('[ASSERT]', ...d); }
    public notice(...d: unknown[]) { this.p('NOTICE', d); }
    public trace(..._d: unknown[]) {}
    public bug(...d: unknown[]) { console.error('[BUG]', ...d); }
    public log(..._d: unknown[]) {}
    public chat(..._d: unknown[]) {}
    public drop(..._d: unknown[]) {}
    public general(..._d: unknown[]) {}
    public stores(..._d: unknown[]) {}
    public trade(..._d: unknown[]) {}
}
export default new Log();
