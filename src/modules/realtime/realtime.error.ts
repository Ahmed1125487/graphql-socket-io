import { Socket } from "socket.io";
import { ApplicationException } from "./../../Common/exception";

// an Error object does not survive JSON, and internal errors must not reach the client
export const emitSocketError = (socket: Socket, error: unknown) => {
  if (error instanceof ApplicationException) {
    socket.emit("custom_error", { message: error.message, status: error.status });
    return;
  }
  console.error(error);
  socket.emit("custom_error", { message: "Internal server error", status: 500 });
};
