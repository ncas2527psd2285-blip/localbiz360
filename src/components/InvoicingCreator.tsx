import React, { useState } from "react";
import { Customer, InventoryItem, InvoiceItem, Invoice } from "../types";
import { Plus, Trash, Printer, FileSpreadsheet, ShieldAlert, CheckCircle2, Ticket, QrCode } from "lucide-react";

interface InvoicingCreatorProps {
  customers: Customer[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  onGenerateInvoice: (invoice: {
    customerName: string;
    items: InvoiceItem[];
    discount: number;
    taxRate: number;
    paymentMethod: "Cash" | "Card" | "Bank Transfer" | "UPI";
  }) => Promise<void>;
}

export default function InvoicingCreator({
  customers,
  inventory,
  invoices,
  onGenerateInvoice,
}: InvoicingCreatorProps) {
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [discount, setDiscount] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(0.08); // Default 8% GST/VAT
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "Card" | "Bank Transfer" | "UPI">("Card");

  // Items added to the current billing session
  const [billItems, setBillItems] = useState<InvoiceItem[]>([]);
  // Item form states
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState<number>(1);
  const [customPrice, setCustomPrice] = useState<number>(0);
  
  // States for printing / QR preview
  const [activeInvoicePreview, setActiveInvoicePreview] = useState<Invoice | null>(null);
  const [showQRModal, setShowQRModal] = useState<Invoice | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // When a product is selected in dropdown, autofill its unit price
  const handleProductSelectionChange = (productName: string) => {
    setSelectedProduct(productName);
    const prod = inventory.find((item) => item.name === productName);
    if (prod) {
      setCustomPrice(prod.price);
    }
  };

  const handleAddItemToBill = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProduct) {
      setErrorMsg("Please select a product/service first.");
      return;
    }

    const prod = inventory.find((item) => item.name === selectedProduct);
    if (prod && prod.quantity < quantity) {
      setErrorMsg(`Insufficient Stock! Only ${prod.quantity} units of "${prod.name}" are available in inventory.`);
      return;
    }

    // Check if item already exists in bill, if so, merge
    const existingIdx = billItems.findIndex((item) => item.name === selectedProduct);
    if (existingIdx !== -1) {
      const updated = [...billItems];
      updated[existingIdx].quantity += quantity;
      setBillItems(updated);
    } else {
      setBillItems([...billItems, { name: selectedProduct, price: customPrice, quantity }]);
    }

    // Reset product selection
    setSelectedProduct("");
    setQuantity(1);
    setCustomPrice(0);
  };

  const handleRemoveItemFromBill = (idx: number) => {
    const updated = [...billItems];
    updated.splice(idx, 1);
    setBillItems(updated);
  };

  // Compute live subtotal
  const subtotal = billItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountedTotal = Math.max(0, subtotal - discount);
  const taxValue = discountedTotal * taxRate;
  const grandTotal = Math.round((discountedTotal + taxValue) * 100) / 100;

  const handleProcessBilling = async () => {
    setErrorMsg(null);
    if (!selectedCustomer) {
      setErrorMsg("Please select or type a Customer name to bind billing.");
      return;
    }
    if (billItems.length === 0) {
      setErrorMsg("Please add at least one item/service to the invoice.");
      return;
    }

    await onGenerateInvoice({
      customerName: selectedCustomer,
      items: billItems,
      discount,
      taxRate,
      paymentMethod,
    });

    // Clear current session
    setBillItems([]);
    setDiscount(0);
    // Auto-select the last generated invoice as active preview
    setTimeout(() => {
      if (invoices.length > 0) {
        // Since invoices is updated, set it
        setActiveInvoicePreview(invoices[invoices.length - 1]);
      }
    }, 500);
  };

  return (
    <div id="invoicing-creator-view" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 border border-slate-200/80 rounded-xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Invoice Generator</h1>
          <p className="text-xs text-slate-500 mt-1">
            Produce tax-compliant digital invoices, deduct stock levels, and award loyalty points.
          </p>
        </div>
        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg font-mono">
          Tax Engine Configured (GST/VAT)
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
          <ShieldAlert className="h-4 w-4 text-red-500 shrink-0" />
          <span className="font-semibold leading-normal">{errorMsg}</span>
        </div>
      )}

      {/* Main split: left billing creator, right history and active bill receipt */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Creator Session: Span 3 */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-xl shadow-sm p-5 space-y-4">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono border-b border-slate-100 pb-2">
            Active Billing Session
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Customer select */}
            <div>
              <label className="block text-xs font-medium text-slate-600">Choose Customer</label>
              <select
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 text-slate-700 bg-white"
              >
                <option value="">-- Choose Customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} — ({c.phone || "No phone"})
                  </option>
                ))}
              </select>
            </div>

            {/* Quick manual customer entry helper */}
            <div>
              <label className="block text-xs font-medium text-slate-600">Or Type Walk-in Name</label>
              <input
                type="text"
                placeholder="Walk-in Client"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Product selection adder */}
          <form onSubmit={handleAddItemToBill} className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
            <h3 className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
              <Plus className="h-3.5 w-3.5 text-indigo-600" />
              <span>Add Products/Services to Cart</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <div className="sm:col-span-2">
                <select
                  value={selectedProduct}
                  onChange={(e) => handleProductSelectionChange(e.target.value)}
                  className="block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 text-slate-700 bg-white"
                >
                  <option value="">-- Choose Item/Product --</option>
                  {inventory.map((item) => (
                    <option key={item.id} value={item.name} disabled={item.quantity === 0}>
                      {item.name} (${item.price.toFixed(2)}) — {item.quantity} in stock
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  type="number"
                  min="1"
                  placeholder="Qty"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1"
                />
              </div>
              <div>
                <button
                  type="submit"
                  className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                >
                  Add Item
                </button>
              </div>
            </div>
          </form>

          {/* Cart Table */}
          <div className="border border-slate-200/80 rounded-xl overflow-hidden text-xs">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-600">Product / Service</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-600">Price</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-600">Qty</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-600">Subtotal</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {billItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400 italic">
                      Cart is empty. Select items to construct invoice.
                    </td>
                  </tr>
                ) : (
                  billItems.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2.5 font-medium text-slate-800">{item.name}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">${item.price.toFixed(2)}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-800">{item.quantity}</td>
                      <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveItemFromBill(index)}
                          className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Summary Computations & Discounts */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-600">Apply Discount ($)</label>
              <div className="relative rounded-md shadow-sm max-w-[200px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Ticket className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <input
                  type="number"
                  min="0"
                  max={subtotal}
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  placeholder="Discount value"
                />
              </div>

              <div className="pt-2">
                <label className="block text-xs font-medium text-slate-600">Tax / VAT Rates</label>
                <select
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs max-w-[200px]"
                >
                  <option value="0.0">No Tax (0%)</option>
                  <option value="0.05">Standard Service GST (5%)</option>
                  <option value="0.08">Integrated VAT (8%)</option>
                  <option value="0.12">Luxury Operations (12%)</option>
                </select>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-medium text-slate-600">Method of Payment</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs max-w-[200px]"
                >
                  <option value="Card">Credit / Debit Card</option>
                  <option value="Cash">Cash Ledger</option>
                  <option value="UPI">Instant UPI (QR)</option>
                  <option value="Bank Transfer">Direct Bank Transfer</option>
                </select>
              </div>
            </div>

            <div className="bg-slate-50 p-4 border border-slate-200/60 rounded-xl space-y-2 text-xs flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal Amount:</span>
                  <span className="font-mono">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Discount deductions:</span>
                  <span className="font-mono text-red-600">-${discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>GST/VAT Tax ({Math.round(taxRate * 100)}%):</span>
                  <span className="font-mono">${taxValue.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-200 pt-2">
                  <span>Grand Total (USD):</span>
                  <span className="font-mono text-indigo-600">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProcessBilling}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all mt-4 text-center shadow-xs"
              >
                Lock Invoice & Deduct Inventory
              </button>
            </div>
          </div>
        </div>

        {/* Invoice List & Previewer: Span 2 */}
        <div className="lg:col-span-2 space-y-6">
          {/* Invoice Record List */}
          <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm p-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono border-b border-slate-100 pb-1.5">
              Recent Tenant Invoices
            </h3>
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {invoices.length === 0 ? (
                <div className="text-xs text-slate-400 italic text-center py-4">No historic invoices.</div>
              ) : (
                invoices.map((inv) => (
                  <div
                    key={inv.id}
                    onClick={() => setActiveInvoicePreview(inv)}
                    className={`p-2.5 border rounded-lg flex items-center justify-between text-xs cursor-pointer transition-all ${
                      activeInvoicePreview?.id === inv.id
                        ? "bg-indigo-50/50 border-indigo-400"
                        : "bg-white hover:bg-slate-50 border-slate-200/60"
                    }`}
                  >
                    <div>
                      <strong className="text-slate-800 text-[11px] block">{inv.invoiceNumber}</strong>
                      <span className="text-slate-500 text-[10px] block font-medium">{inv.customerName} • {inv.date}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 block font-mono">${inv.total.toFixed(2)}</span>
                      <span className="text-[9px] bg-slate-100 text-slate-700 font-bold px-1.5 py-0.2 rounded font-mono uppercase">
                        {inv.paymentMethod}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Invoice Preview Panel */}
          {activeInvoicePreview && (
            <div className="bg-slate-900 text-white border border-slate-950 rounded-xl shadow-md p-5 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm tracking-tight font-sans">LocalBiz360 Invoice</h4>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{activeInvoicePreview.invoiceNumber}</span>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => {
                      alert("Simulating Invoice Thermal Print Dispatch. Receipt pushed to virtual local printer stream!");
                    }}
                    className="p-1.5 bg-slate-800 text-slate-300 hover:text-white rounded"
                    title="Print Receipt"
                  >
                    <Printer className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setShowQRModal(activeInvoicePreview)}
                    className="p-1.5 bg-slate-800 text-slate-300 hover:text-white rounded"
                    title="QR Code invoice delivery"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1 text-[11px] text-slate-300">
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span className="font-sans font-bold text-white">{activeInvoicePreview.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date Processed:</span>
                  <span>{activeInvoicePreview.date}</span>
                </div>
                <div className="flex justify-between">
                  <span>Method:</span>
                  <span>{activeInvoicePreview.paymentMethod}</span>
                </div>
              </div>

              <div className="border-t border-b border-slate-800 py-2.5 my-2 text-[11px] space-y-1">
                {activeInvoicePreview.items?.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-slate-300">
                    <span>{it.name} x{it.quantity}</span>
                    <span>${(it.price * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-right text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Deduction (Discount):</span>
                  <span className="text-red-400">-${activeInvoicePreview.discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax ({Math.round(activeInvoicePreview.taxRate * 100)}%):</span>
                  <span>${(activeInvoicePreview.total - (activeInvoicePreview.items?.reduce((a, b) => a + b.price * b.quantity, 0) - activeInvoicePreview.discount)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white text-xs font-bold pt-1 border-t border-slate-800">
                  <span>Paid Total:</span>
                  <span className="text-emerald-400">${activeInvoicePreview.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center text-[9px] text-slate-500 pt-2 border-t border-slate-800">
                * Real stock levels updated for this tenant workspace. *
              </div>
            </div>
          )}
        </div>
      </div>

      {/* QR Code Invoice Modal */}
      {showQRModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-xs p-6 overflow-hidden text-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase font-mono mb-4">
              QR Code Bill Delivery
            </h3>
            
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center mb-4">
              {/* Simple beautiful SVG QR Code mock */}
              <svg className="h-32 w-32 text-slate-900" viewBox="0 0 100 100">
                <rect width="100" height="100" fill="none" />
                <path d="M5 5h30v30H5zm10 10h10v10H15zm50-10h30v30H65zm10 10h10v10H75zM5 65h30v30H5zm10 10h10v10H15zm55 5h10v10H70zm5-15h10v10H75zm-15 5h10v10H60zm-15-50h10v10H45zm5 15h10v10H50zm-15 15h10v10H35zm10 5h10v10H45z" fill="currentColor" />
              </svg>
              <span className="text-[10px] text-slate-400 font-mono mt-3">Scan to open digital PDF</span>
            </div>

            <div className="text-xs text-slate-600 mb-4">
              Digital invoice <strong>{showQRModal.invoiceNumber}</strong> is ready for delivery. Customers can scan this code to instant download their receipts.
            </div>

            <button
              onClick={() => setShowQRModal(null)}
              className="w-full py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
