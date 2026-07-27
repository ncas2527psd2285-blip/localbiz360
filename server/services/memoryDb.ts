import { getInitialBusinesses, getInitialMockUsers, TenantBusiness, MockUser } from "../utils/seedData";

let businesses = getInitialBusinesses();
let mockUsers = getInitialMockUsers();

export function getMemoryBusinesses(): Record<string, TenantBusiness> {
  return businesses;
}

export function getMemoryMockUsers(): MockUser[] {
  return mockUsers;
}

export function setMemoryBusinesses(newBizs: Record<string, TenantBusiness>) {
  businesses = newBizs;
}

export function setMemoryMockUsers(newUsers: MockUser[]) {
  mockUsers = newUsers;
}
