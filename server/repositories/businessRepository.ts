import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "../services/memoryDb";
import { isDbConnected } from "../database/connection";

export class BusinessRepository {
  static async findById(id: string) {
    if (isDbConnected()) {
      const doc = await BusinessModel.findOne({ id });
      if (doc) return doc.toObject();
    }
    const memory = getMemoryBusinesses();
    return memory[id] || null;
  }

  static async findAll() {
    if (isDbConnected()) {
      const docs = await BusinessModel.find({});
      return docs.map((d) => d.toObject());
    }
    return Object.values(getMemoryBusinesses());
  }
}

export default BusinessRepository;
