import React, { useState } from "react";
import { Appointment } from "../types";
import { Calendar, PlusCircle, User, Clock, AlertCircle, RefreshCw, X, Check, XCircle, Search } from "lucide-react";

interface AppointmentCalendarProps {
  appointments: Appointment[];
  employees: { id: string; name: string; role: string }[];
  onAddAppointment: (appointment: Omit<Appointment, "id" | "status">) => Promise<boolean>;
  onUpdateAppointment: (id: string, updates: Partial<Appointment>) => Promise<boolean>;
  onDeleteAppointment: (id: string) => Promise<void>;
  businessType: string;
}

export default function AppointmentCalendar({
  appointments,
  employees,
  onAddAppointment,
  onUpdateAppointment,
  onDeleteAppointment,
  businessType,
}: AppointmentCalendarProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("2026-07-13"); // Default system context
  
  // New Appointment Fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [date, setDate] = useState("2026-07-13");
  const [time, setTime] = useState("10:00 AM");
  const [service, setService] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Suggested service presets based on business type
  const getServicePresets = () => {
    switch (businessType) {
      case "Beauty Salon":
        return ["Haircut & Styling", "Manicure & Pedicure", "Facial Treatment", "Beard Trim & Clean Shave"];
      case "Medical Clinic":
        return ["General Consultation", "Dental Checkup", "Blood Test Sampling", "Physiotherapy Session"];
      case "Grocery Store":
        return ["Curbside Pickup Delivery", "Home Delivery Slot", "VIP Instore Personal Shopping"];
      default:
        return ["Standard Support", "Consultation Meeting", "Site Visit Service"];
    }
  };

  const services = getServicePresets();

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !service || !assignedTo) {
      setError("Please fill in all mandatory fields: Customer, Service, and Staff.");
      return;
    }

    const success = await onAddAppointment({
      customerName,
      customerPhone,
      date,
      time,
      service,
      assignedTo,
    });

    if (success) {
      setCustomerName("");
      setCustomerPhone("");
      setService("");
      setAssignedTo("");
      setShowAddForm(false);
    } else {
      setError(`Double Booking Conflict! ${assignedTo} is already scheduled on ${date} at ${time}.`);
    }
  };

  const handleStatusChange = async (id: string, status: "Completed" | "Cancelled" | "Pending") => {
    await onUpdateAppointment(id, { status });
  };

  // Filter appointments
  const filteredAppointments = appointments.filter((app) => {
    const matchesSearch = app.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || app.service.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = !selectedDate || app.date === selectedDate;
    return matchesSearch && matchesDate;
  });

  return (
    <div id="appointment-calendar-view" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 border border-slate-200/80 rounded-xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Appointment Scheduler</h1>
          <p className="text-xs text-slate-500 mt-1">
            Prevent double-bookings, dispatch staff, and manage daily client operational streams.
          </p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(true);
            setError(null);
            if (employees.length > 0 && !assignedTo) {
              setAssignedTo(employees[0].name);
            }
            if (services.length > 0 && !service) {
              setService(services[0]);
            }
          }}
          className="inline-flex items-center space-x-1.5 self-start sm:self-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Book Appointment</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 bg-white p-5 border border-slate-200/80 rounded-xl shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">Date Select</h3>
          <div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 text-slate-700 focus:outline-none"
            />
            <button
              onClick={() => setSelectedDate("")}
              className="mt-2 text-[10px] text-slate-500 hover:text-indigo-600 font-semibold flex items-center space-x-1 cursor-pointer"
            >
              <span>View All Dates ({appointments.length})</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono mb-2">Search</h3>
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, service..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1 w-full border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-slate-50/50"
              />
            </div>
          </div>
        </div>

        {/* Appointments List Agenda */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
              Agenda Slots {selectedDate ? `for ${selectedDate}` : "(All Dates)"}
            </h3>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full font-mono">
              {filteredAppointments.length} matching slots
            </span>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs italic">
              No appointments scheduled for this selection.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredAppointments.map((app) => (
                <div
                  key={app.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:bg-slate-50/40 ${
                    app.status === "Completed"
                      ? "opacity-60 bg-slate-50/30"
                      : app.status === "Cancelled"
                      ? "opacity-50 line-through bg-red-50/10"
                      : "bg-white"
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <div className={`h-10 w-10 rounded-xl flex flex-col items-center justify-center text-white shrink-0 shadow-sm ${
                      app.status === "Completed"
                        ? "bg-slate-400"
                        : app.status === "Cancelled"
                        ? "bg-red-400"
                        : "bg-indigo-600"
                    }`}>
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <strong className="text-xs text-slate-900 font-sans">{app.customerName}</strong>
                        {app.customerPhone && (
                          <span className="text-[10px] text-slate-400 font-mono">({app.customerPhone})</span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-slate-600 mt-0.5">{app.service}</div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 mt-1 font-mono">
                        <span className="flex items-center space-x-1">
                          <User className="h-3 w-3 text-slate-400" />
                          <span>Staff: {app.assignedTo}</span>
                        </span>
                        <span>•</span>
                        <span>Date: {app.date}</span>
                        <span>•</span>
                        <span>Time: {app.time}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Badges */}
                  <div className="flex items-center space-x-2 self-end sm:self-center">
                    {app.status === "Pending" ? (
                      <>
                        <button
                          onClick={() => handleStatusChange(app.id, "Completed")}
                          className="inline-flex items-center space-x-1 px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Complete</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(app.id, "Cancelled")}
                          className="inline-flex items-center space-x-1 px-2 py-1 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                          <span>Cancel</span>
                        </button>
                      </>
                    ) : (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        app.status === "Completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-800"
                      }`}>
                        {app.status}
                      </span>
                    )}
                    <button
                      onClick={() => onDeleteAppointment(app.id)}
                      className="p-1 hover:bg-slate-100 text-slate-400 hover:text-red-600 rounded"
                      title="Remove Slot"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Book Appointment Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Book Dynamic Customer Slot
            </h3>
            {error && (
              <div className="my-3 p-3 bg-red-50 border border-red-100 text-red-700 rounded-lg text-xs flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span className="font-medium leading-normal">{error}</span>
              </div>
            )}
            <form onSubmit={handleBookingSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600">Customer Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Jack Sparrow"
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Customer Phone (Optional)</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 555-0982"
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Booking Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Booking Time Slot</label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="01:00 PM">01:00 PM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:00 PM">05:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Operational Service Type</label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                >
                  {services.map((preset) => (
                    <option key={preset} value={preset}>{preset}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Assign Staff Member</label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                >
                  <option value="">-- Choose Staff --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={`${emp.name} (${emp.role})`}>
                      {emp.name} — {emp.role}
                    </option>
                  ))}
                </select>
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
                  Dispatched Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
