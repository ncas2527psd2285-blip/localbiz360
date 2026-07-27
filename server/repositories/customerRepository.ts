import { CustomerModel } from "../models/Customer";
import { getMemoryBusinesses } from "../services/memoryDb";
import { isDbConnected } from "../database/connection";

export class CustomerRepository {
  static async findByBusinessId(businessId: string) {
    if (isDbConnected()) {
      const docs = await CustomerModel.find({ businessId });
      return docs.map((d) => d.toObject());
    }
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    return biz ? biz.customers : [];
  }
}

export default CustomerRepository;
