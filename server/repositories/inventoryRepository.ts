import { InventoryModel } from "../models/Inventory";
import { getMemoryBusinesses } from "../services/memoryDb";
import { isDbConnected } from "../database/connection";

export class InventoryRepository {
  static async findByBusinessId(businessId: string) {
    if (isDbConnected()) {
      const docs = await InventoryModel.find({ businessId });
      return docs.map((d) => d.toObject());
    }
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    return biz ? biz.inventory : [];
  }
}

export default InventoryRepository;
