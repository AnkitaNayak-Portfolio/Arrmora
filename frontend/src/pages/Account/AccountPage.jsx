import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { logoutCustomer } from '../../store/authSlice';
import { formatPrice } from '../../utils/format';

export default function AccountPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [tab, setTab] = useState('orders');
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');
  const [invoice, setInvoice] = useState(null);

  const loadData = () => {
    api.get('/orders/my-orders').then(({ data }) => setOrders(data.orders || [])).catch(() => {});
    api.get('/addresses').then(({ data }) => setAddresses(data.addresses || [])).catch(() => {});
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user, navigate]);

  const addAddress = async (e) => {
    e.preventDefault();
    await api.post('/addresses', newAddr);
    setNewAddr({ label: 'Home', fullName: '', phone: '', addressLine1: '', city: '', state: '', postalCode: '' });
    loadData();
  };

  const deleteAddress = async (id) => {
    await api.delete(`/addresses/${id}`);
    loadData();
  };

  const requestReturn = async (orderId) => {
    const reason = prompt('Reason for return:');
    if (!reason) return;
    await api.post(`/orders/${orderId}/return`, { reason });
    loadData();
  };

  const cancelOrder = async (orderId) => {
    if (!confirm('Cancel this order?')) return;
    await api.put(`/orders/${orderId}/cancel`, { reason: 'Customer requested cancellation' });
    loadData();
  };

  const viewInvoice = async (orderId) => {
    const { data } = await api.get(`/orders/${orderId}/invoice`);
    setInvoice(data.invoice);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const { data } = await api.put('/auth/change-password', pwForm);
      setMsg(data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to update password');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#1A1A18]/10 pb-6 mb-10 gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880]">Private Client</p>
          <h1 className="font-editorial text-4xl">{user.name}</h1>
          <p className="text-sm text-[#6E6D68]">{user.email}</p>
        </div>
        <button
          onClick={() => {
            dispatch(logoutCustomer());
            navigate('/');
          }}
          className="px-6 py-2.5 border border-[#1B3022] text-xs uppercase tracking-widest hover:bg-[#1B3022] hover:text-[#FAF8F5]"
        >
          Sign Out
        </button>
      </div>

      <div className="flex gap-6 border-b border-[#1A1A18]/10 mb-8 text-xs uppercase tracking-widest">
        <button
          onClick={() => setTab('orders')}
          className={`pb-3 ${tab === 'orders' ? 'border-b-2 border-[#1B3022] font-medium' : 'text-[#6E6D68]'}`}
        >
          Orders ({orders.length})
        </button>
        <button
          onClick={() => setTab('addresses')}
          className={`pb-3 ${tab === 'addresses' ? 'border-b-2 border-[#1B3022] font-medium' : 'text-[#6E6D68]'}`}
        >
          Saved Addresses ({addresses.length})
        </button>
        <button
          onClick={() => setTab('security')}
          className={`pb-3 ${tab === 'security' ? 'border-b-2 border-[#1B3022] font-medium' : 'text-[#6E6D68]'}`}
        >
          Security
        </button>
      </div>

      {tab === 'orders' && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <p className="text-sm text-[#6E6D68]">You have not placed any orders yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o._id} className="border border-[#1A1A18]/10 p-6 space-y-3">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-medium">{o.orderNumber}</span>
                  <span className="px-3 py-1 bg-[#EFECE6] text-xs uppercase tracking-wider">
                    {o.orderStatus}
                  </span>
                </div>
                <p className="text-xs text-[#6E6D68]">
                  Placed on {new Date(o.createdAt).toLocaleDateString()} · {o.paymentMethod} ({o.paymentStatus})
                </p>
                <div className="flex justify-between items-center text-sm pt-2 border-t border-[#1A1A18]/5">
                  <span>{o.items.length} item(s)</span>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => viewInvoice(o._id)}
                      className="text-xs underline text-[#1B3022]"
                    >
                      Invoice
                    </button>
                    {['Pending', 'Confirmed'].includes(o.orderStatus) && (
                      <button
                        onClick={() => cancelOrder(o._id)}
                        className="text-xs underline text-red-700"
                      >
                        Cancel Order
                      </button>
                    )}
                    {o.orderStatus === 'Delivered' && (
                      <button
                        onClick={() => requestReturn(o._id)}
                        className="text-xs underline text-[#1B3022]"
                      >
                        Request Return
                      </button>
                    )}
                    <span className="font-medium">{formatPrice(o.totalAmount)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {addresses.map((a) => (
              <div key={a._id} className="border border-[#1A1A18]/10 p-5 text-sm flex justify-between">
                <div className="space-y-1">
                  <p className="font-medium">{a.fullName} ({a.label})</p>
                  <p className="text-[#6E6D68]">{a.addressLine1}</p>
                  <p className="text-[#6E6D68]">{a.city}, {a.state} - {a.postalCode}</p>
                  <p className="text-[#6E6D68]">{a.phone}</p>
                </div>
                <button onClick={() => deleteAddress(a._id)} className="text-xs text-red-600 h-fit">
                  Delete
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addAddress} className="border border-[#1A1A18]/10 p-6 space-y-3 h-fit">
            <h3 className="font-editorial text-xl">Add New Address</h3>
            <input required placeholder="Full Name" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} className="w-full border px-3 py-2 text-sm" />
            <input required placeholder="Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="w-full border px-3 py-2 text-sm" />
            <input required placeholder="Address Line 1" value={newAddr.addressLine1} onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })} className="w-full border px-3 py-2 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="border px-3 py-2 text-sm" />
              <input required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="border px-3 py-2 text-sm" />
              <input required placeholder="Pincode" value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} className="border px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full py-3 bg-[#1B3022] text-white text-xs uppercase tracking-widest">
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === 'security' && (
        <form onSubmit={changePassword} className="max-w-md border border-[#1A1A18]/10 p-6 space-y-4">
          <h3 className="font-editorial text-xl">Change Password</h3>
          {msg && <p className="text-xs text-[#1B3022]">{msg}</p>}
          <input type="password" required placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full border px-3 py-2 text-sm" />
          <input type="password" required minLength={6} placeholder="New Password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full border px-3 py-2 text-sm" />
          <button type="submit" className="px-6 py-3 bg-[#1B3022] text-white text-xs uppercase tracking-widest">
            Update Password
          </button>
        </form>
      )}

      {invoice && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setInvoice(null)}>
          <div className="bg-white max-w-lg w-full p-8 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h2 className="font-editorial text-2xl text-[#1B3022]">ARRMORA Invoice</h2>
                <p className="text-xs text-[#6E6D68]">{invoice.invoiceNumber} · Order {invoice.orderNumber}</p>
              </div>
              <button onClick={() => window.print()} className="px-3 py-1 bg-[#1B3022] text-white text-xs uppercase">Print</button>
            </div>
            <div className="text-xs space-y-1 text-[#5C665E]">
              <p><strong>Billed To:</strong> {invoice.customer?.name} ({invoice.customer?.email})</p>
              <p>{invoice.billingAndShipping?.addressLine1}, {invoice.billingAndShipping?.city}, {invoice.billingAndShipping?.state} - {invoice.billingAndShipping?.postalCode}</p>
            </div>
            <div className="border-t border-b py-3 space-y-2 text-sm">
              {invoice.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.nameSnapshot} × {item.quantity}</span>
                  <span>{formatPrice(item.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between text-xs text-[#6E6D68]"><span>Subtotal</span><span>{formatPrice(invoice.subtotal)}</span></div>
              <div className="flex justify-between text-xs text-[#6E6D68]"><span>Tax</span><span>{formatPrice(invoice.taxAmount)}</span></div>
              <div className="flex justify-between text-xs text-[#6E6D68]"><span>Shipping</span><span>{formatPrice(invoice.shippingCharge)}</span></div>
              <div className="flex justify-between font-semibold pt-2 border-t"><span>Total</span><span>{formatPrice(invoice.totalAmount)}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
