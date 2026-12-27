import { IAuthSocket } from "./../../../Common/interface/auth.interface";
import { userEvent, UserEvent } from "./user.events";

export class UserGateway {
  private userEvent: UserEvent;
  constructor() {
    this.userEvent = userEvent;
  }

  registerEvents = (socket: IAuthSocket) => {
    socket.on("profile", async () => {
      await this.userEvent.profile(socket);
    });
  };
}

export const userGateway = new UserGateway();
