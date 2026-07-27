import React, { useState } from "react";
import { TenantBusiness } from "../types";
import { FileSpreadsheet, Download, Filter, FileJson, BadgeAlert, ClipboardCheck } from "lucide-react";

interface ReportsGeneratorProps {
  tenant: TenantBusiness;
}

export default function ReportsGenerator({ tenant }: ReportsGeneratorProps) {
  const [activeReportTab, setActiveReportTab] = useState<"sales" | "inventory" | "customers" | "appointments">("sales");

  // CSV/JSON Export Handler
  const handleExportFile = (type: typeof activeReportTab, format: "csv" | "json") => {
    let content = "";
    let mimeType = "";
    let fileExtension = format;

    if (format === "csv") {
      mimeType = "text/csv;charset=utf-8;";
      if (type === "sales") {
        content =
          "Invoice Number,Customer Name,Invoice Date,Discount Applied,Tax Rate,Grand Total,Payment Method,Status\n" +
          tenant.invoices
            .map(
              (i) =>
                `"${i.invoiceNumber}","${i.customerName}","${i.date}",${i.discount},${i.taxRate},${i.total},"${i.paymentMethod}","${i.status}"`
            )
            .join("\n");
      } else if (type === "inventory") {
        content =
          "Product Name,In Stock Quantity,Low Alert Threshold,Price (USD),Supplier Name\n" +
          tenant.inventory
            .map(
              (item) =>
                `"${item.name}",${item.quantity},${item.lowStockLevel},${item.price},"${item.supplier}"`
            )
            .join("\n");
      } else if (type === "customers") {
        content =
          "Customer Name,Phone Number,Email,Address,Loyalty Points Balance\n" +
          tenant.customers
            .map(
              (c) =>
                `"${c.name}","${c.phone || "N/A"}","${c.email || "N/A"}","${c.address || "N/A"}",${c.loyaltyPoints}`
            )
            .join("\n");
      } else if (type === "appointments") {
        content =
          "Customer Name,Date,Time,Service,Assigned Staff,Status\n" +
          tenant.appointments
            .map(
              (a) =>
                `"${a.customerName}","${a.date}","${a.time}","${a.service}","${a.assignedTo}","${a.status}"`
            )
            .join("\n");
      }
    } else {
      // JSON format
      mimeType = "application/json;charset=utf-8;";
      let dataToExport: any = [];
      if (type === "sales") dataToExport = tenant.invoices;
      else if (type === "inventory") dataToExport = tenant.inventory;
      else if (type === "customers") dataToExport = tenant.customers;
      else if (type === "appointments") dataToExport = tenant.appointments;
      content = JSON.stringify(dataToExport, null, 2);
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${tenant.id}-${type}-report-${new Date().toISOString().split("T")[0]}.${fileExtension}`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="reports-generator-view" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 border border-slate-200/80 rounded-xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Report Generator</h1>
          <p className="text-xs text-slate-500 mt-1">
            Audit localized operational spreadsheets, filter columns, and trigger immediate CSV / JSON data exports.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleExportFile(activeReportTab, "csv")}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer shadow-xs"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleExportFile(activeReportTab, "json")}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer shadow-xs"
          >
            <FileJson className="h-4 w-4" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        {(["sales", "inventory", "customers", "appointments"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveReportTab(tab)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider font-mono border-b-2 transition-all cursor-pointer ${
              activeReportTab === tab
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            {tab} Reports
          </button>
        ))}
      </div>

      {/* Selected Report Table Details */}
      <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden text-xs">
        {activeReportTab === "sales" && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <strong className="text-slate-800 uppercase tracking-wide font-mono text-[11px]">Audit: Sales Ledgers</strong>
              <span className="font-mono text-indigo-600 font-bold">Total revenue logged: ${tenant.invoices.reduce((a, b) => a + b.total, 0).toFixed(2)}</span>
            </div>
            {tenant.invoices.length === 0 ? (
              <div className="p-12 text-center text-slate-400 italic">No sales invoices logged.</div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Invoice Ref</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Client</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Date Logged</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Discount Applied</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Payment</th>
                    <th className="px-6 py-3 text-right font-semibold text-slate-600">Grand Total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100 font-medium text-slate-600">
                  {tenant.invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-3 text-slate-900 font-bold font-mono">{inv.invoiceNumber}</td>
                      <td className="px-6 py-3 text-slate-900 font-semibold">{inv.customerName}</td>
                      <td className="px-6 py-3">{inv.date}</td>
                      <td className="px-6 py-3 text-red-500 font-mono">-${inv.discount.toFixed(2)}</td>
                      <td className="px-6 py-3 font-mono">{inv.paymentMethod}</td>
                      <td className="px-6 py-3 text-right text-slate-950 font-bold font-mono">${inv.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeReportTab === "inventory" && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <strong className="text-slate-800 uppercase tracking-wide font-mono text-[11px]">Audit: Inventory Records</strong>
              <span className="font-mono text-indigo-600 font-bold">Product Stock Segments: {tenant.inventory.length}</span>
            </div>
            {tenant.inventory.length === 0 ? (
              <div className="p-12 text-center text-slate-400 italic">No inventory products registered.</div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Product / Supply</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Stock Quantity</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Alarm Threshold</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Price (USD)</th>
                    <th className="px-6 py-3 text-right font-semibold text-slate-600">Supplier Name</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100 text-slate-600 font-medium">
                  {tenant.inventory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-3 font-bold text-slate-900">{item.name}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold font-mono ${item.quantity <= item.lowStockLevel ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-800"}`}>
                          {item.quantity} Units
                        </span>
                      </td>
                      <td className="px-6 py-3 font-mono text-slate-400">{item.lowStockLevel} units</td>
                      <td className="px-6 py-3 font-mono">${item.price.toFixed(2)}</td>
                      <td className="px-6 py-3 text-right text-slate-700">{item.supplier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeReportTab === "customers" && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <strong className="text-slate-800 uppercase tracking-wide font-mono text-[11px]">Audit: Customer Registry</strong>
              <span className="font-mono text-indigo-600 font-bold">Active Consumer Base: {tenant.customers.length}</span>
            </div>
            {tenant.customers.length === 0 ? (
              <div className="p-12 text-center text-slate-400 italic">No customers registered currently.</div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Consumer Name</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Phone</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Email Address</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Address</th>
                    <th className="px-6 py-3 text-right font-semibold text-slate-600">Loyalty Balance</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100 text-slate-600 font-medium">
                  {tenant.customers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-3 text-slate-900 font-bold">{c.name}</td>
                      <td className="px-6 py-3 font-mono">{c.phone || "N/A"}</td>
                      <td className="px-6 py-3">{c.email || "N/A"}</td>
                      <td className="px-6 py-3 text-slate-500">{c.address || "N/A"}</td>
                      <td className="px-6 py-3 text-right text-amber-600 font-bold font-mono">{c.loyaltyPoints} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeReportTab === "appointments" && (
          <div>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <strong className="text-slate-800 uppercase tracking-wide font-mono text-[11px]">Audit: Appointments Records</strong>
              <span className="font-mono text-indigo-600 font-bold">Scheduled Slots: {tenant.appointments.length}</span>
            </div>
            {tenant.appointments.length === 0 ? (
              <div className="p-12 text-center text-slate-400 italic">No scheduled appointments logged.</div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Customer Name</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Date Logged</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Time Slot</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Specialty Service</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600">Assigned Dispatched</th>
                    <th className="px-6 py-3 text-right font-semibold text-slate-600">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100 text-slate-600 font-medium">
                  {tenant.appointments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-3 text-slate-900 font-bold">{a.customerName}</td>
                      <td className="px-6 py-3 font-mono">{a.date}</td>
                      <td className="px-6 py-3 font-mono">{a.time}</td>
                      <td className="px-6 py-3 text-slate-900">{a.service}</td>
                      <td className="px-6 py-3 font-mono text-indigo-600">{a.assignedTo}</td>
                      <td className="px-6 py-3 text-right">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold font-mono ${
                          a.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : a.status === "Cancelled"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        }`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
