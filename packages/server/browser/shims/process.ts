let p: any = (globalThis as any).process ?? { argv: [], env: {}, on: () => undefined, stdin: { resume: () => undefined } };
export default p;
export let exit = () => undefined;
