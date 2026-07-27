import { AppointmentModel } from "../models/Appointment";
import { getMemoryBusinesses } from "../services/memoryDb";
import { isDbConnected } from "../database/connection";

export class AppointmentRepository {
  static async findByBusinessId(businessId: string) {
    if (isDbConnected()) {
      const docs = await AppointmentModel.find({ businessId });
      return docs.map((d) => d.toObject());
    }
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    return biz ? biz.appointments : [];
  }
}

export default AppointmentRepository;
