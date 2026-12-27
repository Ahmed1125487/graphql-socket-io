import mongoose from "mongoose";
import { cacheService, CacheService } from "./cache.service";

type UserIdType = mongoose.Types.ObjectId | string;

export class RealtimeService {
  private cacheService: CacheService;
  constructor() {
    this.cacheService = cacheService;
  }

  key({ userId }: { userId: UserIdType }) {
    return `user:Socket:${userId.toString()}`;
  }
  async AddSocket({ userId, socket }: { userId: UserIdType; socket: string }) {
    return await this.cacheService.sAdd({ key: this.key({ userId }), value: socket });
  }
  async removeSocket({ userId, socket }: { userId: UserIdType; socket: string }) {
    return await this.cacheService.sRem({ key: this.key({ userId }), value: socket });
  }
  async getSockets({ userId }: { userId: UserIdType }) {
    return await this.cacheService.sMembers({ key: this.key({ userId }) });
  }
  // a server restart drops every connection, so whatever is still stored is stale
  async clearSockets() {
    const keys = await this.cacheService.keysCache({ prefix: "user:Socket:" });
    await this.cacheService.deleteCache({ key: keys });
  }
}

export const realtimeService = new RealtimeService();
