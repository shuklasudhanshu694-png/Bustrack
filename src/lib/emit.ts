type Emitter = {
  to: (room: string) => Emitter;
  emit: (event: string, payload: unknown) => void;
};

export function getIO(): Emitter | null {
  return (globalThis as { __io?: Emitter }).__io ?? null;
}

export function emitToBusAndAdmin(busId: string, event: string, payload: unknown) {
  const io = getIO();
  if (!io) return;
  io.to('admin').to(`bus:${busId}`).emit(event, payload);
}
