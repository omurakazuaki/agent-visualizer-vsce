import { WebSocketServer as WsServer, WebSocket } from 'ws';

export type MessageCallback = (rawJson: string) => void;

/**
 * WebSocket server that receives events from the relay script
 * and makes them available to the extension via callbacks.
 */
export class WebSocketServer {
  private server: WsServer | null = null;
  private callbacks: MessageCallback[] = [];
  private port: number;

  constructor(port: number) {
    this.port = port;
  }

  onMessage(callback: MessageCallback): void {
    this.callbacks.push(callback);
  }

  start(): Promise<void> {
    if (this.server) return Promise.resolve();

    return new Promise((resolve, reject) => {
      this.server = new WsServer({ port: this.port });

      this.server.on('listening', () => {
        console.log(`[AgentVisualizer] WebSocket server listening on port ${this.port}`);
        resolve();
      });

      this.server.on('error', (err) => {
        console.error(`[AgentVisualizer] WebSocket server error:`, err);
        reject(err);
      });

      this.server.on('connection', (ws: WebSocket) => {
        ws.on('message', (data: Buffer | string) => {
          const message = typeof data === 'string' ? data : data.toString('utf-8');
          for (const cb of this.callbacks) {
            try {
              cb(message);
            } catch (err) {
              console.error('[AgentVisualizer] Error in message callback:', err);
            }
          }
        });
      });
    });
  }

  stop(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.server) {
        resolve();
        return;
      }
      this.server.close(() => {
        this.server = null;
        console.log('[AgentVisualizer] WebSocket server stopped');
        resolve();
      });
    });
  }

  isRunning(): boolean {
    return this.server !== null;
  }
}
