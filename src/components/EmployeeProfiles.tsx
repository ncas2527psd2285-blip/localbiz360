import React, { useState } from "react";
import { Employee, LeaveRequest } from "../types";
import { UserCheck, ShieldAlert, PlusCircle, CheckCircle, XCircle, DollarSign, Calendar, RefreshCw } from "lucide-react";

interface EmployeeProfilesProps {
  employees: Employee[];
  onAddEmployee: (emp: { name: string; role: Employee["role"]; salary: number }) => Promise<void>;
  onUpdateAttendance: (id: string, status: Employee["status"]) => Promise<void>;
  onLeaveAction: (id: string, requestId: string, action: "Approved" | "Rejected") => Promise<void>;
  onAddLeave: (employeeId: string, duration: string, reason: string) => Promise<void>;
  userRole: string;
}

export default function EmployeeProfiles({
  employees,
  onAddEmployee,
  onUpdateAttendance,
  onLeaveAction,
  onAddLeave,
  userRole,
}: EmployeeProfilesProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showLeaveForm, setShowLeaveForm] = useState<string | null>(null);

  // New employee states
  const [name, setName] = useState("");
  const [role, setRole] = useState<Employee["role"]>("Employee");
  const [salary, setSalary] = useState<number>(3000);

  // New leave states
  const [leaveDuration, setLeaveDuration] = useState("");
  const [leaveReason, setLeaveReason] = useState("");

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onAddEmployee({ name, role, salary });
    setName("");
    setRole("Employee");
    setSalary(3000);
    setShowAddForm(false);
  };

  const handleLeaveSubmit = async (e: React.FormEvent, empId: string) => {
    e.preventDefault();
    if (!leaveDuration.trim() || !leaveReason.trim()) return;
    await onAddLeave(empId, leaveDuration, leaveReason);
    setLeaveDuration("");
    setLeaveReason("");
    setShowLeaveForm(null);
  };

  // Restrict core actions to Owner or Manager
  const isPrivileged = userRole === "Owner" || userRole === "Manager";

  return (
    <div id="employee-profiles-view" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 border border-slate-200/80 rounded-xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Employee Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage roles, log daily attendance, review salary ledgers, and audit leave applications.
          </p>
        </div>
        {isPrivileged && (
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center space-x-1.5 self-start sm:self-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add Employee</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Employees Table: Span 2 */}
        <div className="xl:col-span-2 bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
              Staff Schedules & Wages
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Employee Name
                  </th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Active Role
                  </th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Attendance Index
                  </th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Salary (USD)
                  </th>
                  <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Attendance Control
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 text-xs">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{emp.name}</div>
                      <span className={`inline-block px-2 py-0.5 mt-1 rounded-full text-[9px] font-bold font-mono ${
                        emp.status === "Present"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : emp.status === "On Leave"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}>
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-600">
                      {emp.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-indigo-600 h-full rounded-full"
                            style={{ width: `${emp.attendanceRate}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-slate-700 text-[10px]">{emp.attendanceRate}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold font-mono text-slate-900">
                      ${emp.salary.toLocaleString()}/mo
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {isPrivileged ? (
                        <select
                          value={emp.status}
                          onChange={(e) => onUpdateAttendance(emp.id, e.target.value as any)}
                          className="px-2 py-1 border border-slate-300 rounded-lg text-[10px] focus:outline-none focus:ring-1 bg-white cursor-pointer font-bold text-slate-700"
                        >
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="On Leave">On Leave</option>
                        </select>
                      ) : (
                        <span className="text-slate-400 text-[10px] italic">Locked (Privileged only)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Leave Requests Panel */}
        <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm p-4 space-y-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono border-b border-slate-100 pb-2">
            Leave Requests Stream
          </h3>

          <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
            {employees.every((e) => e.leaveRequests?.length === 0) ? (
              <div className="text-xs text-slate-400 italic text-center py-12">
                No leave requests filed currently.
              </div>
            ) : (
              employees.map((emp) =>
                emp.leaveRequests?.map((req) => (
                  <div
                    key={req.id}
                    className={`p-3.5 border rounded-xl space-y-2.5 transition-all ${
                      req.status === "Pending"
                        ? "bg-indigo-50/20 border-indigo-200/60"
                        : "bg-slate-50 border-slate-200/40 opacity-70"
                    }`}
                  >
                    <div className="flex justify-between items-start text-xs">
                      <div>
                        <strong className="text-slate-900 block font-sans">{emp.name}</strong>
                        <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">{emp.role} • duration: {req.duration}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono ${
                        req.status === "Pending"
                          ? "bg-indigo-100 text-indigo-800"
                          : req.status === "Approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-800"
                      }`}>
                        {req.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed italic bg-white p-2 border border-slate-200/40 rounded-lg">
                      &ldquo;{req.reason}&rdquo;
                    </p>

                    {req.status === "Pending" && (
                      <div className="flex justify-end space-x-2 pt-1 border-t border-dashed border-slate-200/60">
                        {isPrivileged ? (
                          <>
                            <button
                              onClick={() => onLeaveAction(emp.id, req.id, "Approved")}
                              className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => onLeaveAction(emp.id, req.id, "Rejected")}
                              className="inline-flex items-center space-x-1 px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Locked (Owners only)</span>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )
            )}
          </div>

          {/* Quick Leave Request simulator for non-owner roles */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-bold text-slate-700 font-sans">Apply for Leave (Simulation)</h4>
            <div className="space-y-2">
              {employees.map((e) => (
                <button
                  key={e.id}
                  onClick={() => setShowLeaveForm(e.id)}
                  className="w-full text-left p-2 border border-slate-200/80 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 flex justify-between items-center cursor-pointer"
                >
                  <span>Apply leave as {e.name}</span>
                  <Calendar className="h-4 w-4 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Leave Request Form Modal */}
      {showLeaveForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Apply Workspace Leave Form
            </h3>
            <form onSubmit={(e) => handleLeaveSubmit(e, showLeaveForm)} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600">Duration (days/weeks)</label>
                <input
                  type="text"
                  required
                  value={leaveDuration}
                  onChange={(e) => setLeaveDuration(e.target.value)}
                  placeholder="e.g. 3 Days"
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Reason for Request</label>
                <textarea
                  required
                  rows={3}
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="e.g. Medical dentist checkup and rest recovery."
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowLeaveForm(null)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  File Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Add New Staff Profile
            </h3>
            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600">Employee Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Richard Feynman"
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Enterprise Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none bg-white"
                >
                  <option value="Employee">Standard Employee (Staff Specialist)</option>
                  <option value="Manager">Workspace Manager</option>
                  <option value="Receptionist">Schedules Receptionist</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Base Monthly Salary ($)</label>
                <div className="relative mt-1 rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <input
                    type="number"
                    required
                    min="100"
                    value={salary}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    className="block w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Onboard Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
