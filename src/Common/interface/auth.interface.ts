import { Socket } from "socket.io";
import { HUser } from "./../../DB/model/user.model";
import { jWTpayloadtype } from "./../service/token.service";

export interface IAuth {
  user: HUser;
  payload: jWTpayloadtype;
  userId: string;
}

export interface IAuthSocket extends Socket {
  data: IAuth;
}
