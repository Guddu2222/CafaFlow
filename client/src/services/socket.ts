import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace('/api/v1', '')
  : 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;

  public connect(): Socket {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        withCredentials: true,
        transports: ['websocket', 'polling'],
        autoConnect: true,
      });

      this.socket.on('connect', () => {
        console.log('⚡ Connected to CaféFlow Real-Time Engine (Socket ID:', this.socket?.id, ')');
      });

      this.socket.on('disconnect', (reason) => {
        console.warn('⚠️ Real-Time connection disconnected:', reason);
      });

      this.socket.on('connect_error', (err) => {
        console.error('❌ Socket connection error:', err.message);
      });
    } else if (!this.socket.connected) {
      this.socket.connect();
    }

    return this.socket;
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  public getSocket(): Socket | null {
    return this.socket;
  }

  public joinRoom(room: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('join:room', room);
    }
  }

  public leaveRoom(room: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('leave:room', room);
    }
  }

  public on(event: string, callback: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback); // Remove any existing duplicate listener first
      this.socket.on(event, callback);
    }
  }

  public off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      if (callback) {
        this.socket.off(event, callback);
      } else {
        this.socket.off(event);
      }
    }
  }
}

export const socketService = new SocketService();
