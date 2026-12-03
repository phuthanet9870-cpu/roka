let path = { resolve: (...p: string[]) => p.join('/'), join: (...p: string[]) => p.join('/') };
export default path;
export let { resolve, join } = path;
