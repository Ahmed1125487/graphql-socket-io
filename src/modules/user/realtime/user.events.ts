import { IAuthSocket } from "./../../../Common/interface/auth.interface";
import { emitSocketError } from "./../../realtime/realtime.error";
import { userService, UserService } from "./../user.service";

export class UserEvent {
  private userService: UserService;
  constructor() {
    this.userService = userService;
  }

  profile = async (socket: IAuthSocket) => {
    try {
      const profileData = await this.userService.profile(socket.data.user);
      socket.emit("BE TO FE", profileData);
    } catch (error) {
      emitSocketError(socket, error);
    }
  };
}

export const userEvent = new UserEvent();
