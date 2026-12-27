export interface VisitorStore {
  read(): Promise<number>;
  touch(id: string): Promise<number>;
}
export function redisStore(env: Record<string, string | undefined>): VisitorStore | null;
export function memoryStore(): VisitorStore;
export function handleVisitors(request: Request, store: VisitorStore | null): Promise<Response>;
