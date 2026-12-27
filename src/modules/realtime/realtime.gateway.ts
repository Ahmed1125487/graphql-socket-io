import { Server as httpServerType } from "node:http";
import { ExtendedError, Server, Socket } from "socket.io";
import { ORIGINS } from "./../../config";
import { tokenTypeEnum } from "./../../Common/enum/security.enum";
import { ApplicationException, UnAuthorizedException } from "./../../Common/exception";
import { IAuthSocket } from "./../../Common/interface/auth.interface";
import { realtimeService, RealtimeService } from "./../../Common/service/realtime.service";
import { tokenService, TokenService } from "./../../Common/service/token.service";
import { ChatGateway, chatGateway } from "./../chat/realtime/chat.gateway";
import { UserGateway, userGateway } from "./../user/realtime/user.gateway";

export class RealtimeGateway {
  private io!: Server;
  private tokenService: TokenService;
  private realtimeService: RealtimeService;
  private userGateway: UserGateway;
  private chatGateway: ChatGateway;

  constructor() {
    this.tokenService = tokenService;
    this.realtimeService = realtimeService;
    this.userGateway = userGateway;
    this.chatGateway = chatGateway;
  }

  // runs before "connection": no valid access token, no socket
  authentication = async (socket: Socket, next: (err?: ExtendedError) => void) => {
    try {
      const token = socket.handshake?.auth?.token;
      if (typeof token !== "string" || !token) {
        throw new UnAuthorizedException();
      }
      const credentials = await this.tokenService.decodeToken({
        authorization: token,
        tokenType: tokenTypeEnum.ACCESS,
      });
      socket.data = { ...credentials, userId: credentials.user._id.toString() };
      await socket.join(`user:${socket.data.userId}`);
      await this.realtimeService.AddSocket({ userId: socket.data.userId, socket: socket.id });
      next();
    } catch (error) {
      next(error instanceof ApplicationException ? error : new Error("Internal server error"));
    }
  };

  async initializeIo(httpServer: httpServerType) {
    await this.realtimeService.clearSockets();
    this.io = new Server(httpServer, { cors: { origin: ORIGINS.length ? ORIGINS : "*" } });
    this.io.use(this.authentication);

    this.io.on("connection", (socket: IAuthSocket) => {
      this.userGateway.registerEvents(socket);
      this.chatGateway.registerEvents(socket, this.io);
      this.io.emit("user_online", { userId: socket.data.userId });

      socket.on("disconnect", async () => {
        try {
          const userId = socket.data.userId;
          await this.realtimeService.removeSocket({ userId, socket: socket.id });
          // offline only when the last tab / device is gone
          const connectedSockets = await this.realtimeService.getSockets({ userId });
          if (!connectedSockets.length) {
            this.io.emit("user_offline", { userId });
          }
        } catch (error) {
          console.error(error);
        }
      });
    });
  }
}

export const realtimeGateway = new RealtimeGateway();
