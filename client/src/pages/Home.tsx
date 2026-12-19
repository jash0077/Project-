import { useState } from "react";
import { ArrowDownRight, ArrowRight, Box, Check, ChevronDown, CircleHelp, Clock3, Filter, LogOut, MapPin, Package, PackageCheck, Plus, Search, ShieldCheck, Truck, UserRound, Users, X } from "lucide-react";
import { toast } from "sonner";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

const STATUS_LABEL: Record<string, string> = {
  booked: "Booked", pickup_scheduled: "Pickup scheduled", picked_up: "Picked up", in_transit: "In transit",
  out_for_delivery: "Out for delivery", delivered: "Delivered", delivery_failed: "Delivery issue", cancelled: "Cancelled",
};
const NEXT_STATUS: Record<string, string> = {
  booked: "pickup_scheduled", pickup_scheduled: "picked_up", picked_up: "in_transit", in_transit: "out_for_delivery",
  out_for_delivery: "delivered", delivery_failed: "out_for_delivery",
};
const dateText = (value: Date | string) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

function StatusBadge({ status }: { status: string }) {
  return <span className={`status-badge status-${status}`}><i />{STATUS_LABEL[status] ?? status}</span>;
}

export default function Home() {
  const auth = useAuth();
  const utils = trpc.useUtils();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [queryText, setQueryText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [trackInput, setTrackInput] = useState("");
  const [trackRequest, setTrackRequest] = useState("");
  const dashboard = trpc.courier.dashboard.useQuery(undefined, { enabled: auth.isAuthenticated, retry: false });
  const parcels = trpc.courier.list.useQuery({ query: queryText || undefined, status: (statusFilter || undefined) as never }, { enabled: auth.isAuthenticated });
  const tracking = trpc.courier.track.useQuery({ trackingNumber: trackRequest || "CP0000000000" }, { enabled: /^CP[A-F0-9]{10}$/i.test(trackRequest), retry: false });
  const isAdmin = dashboard.data?.role === "admin";
  const isStaff = dashboard.data?.role === "staff" || isAdmin;
  const users = trpc.courier.admin.users.useQuery(undefined, { enabled: Boolean(isAdmin) });
  const updateStatus = trpc.courier.updateStatus.useMutation({ onSuccess: async () => { toast.success("Parcel status updated."); await Promise.all([utils.courier.list.invalidate(), utils.courier.dashboard.invalidate()]); }, onError: (error) => toast.error(error.message) });
  const setCourierRole = trpc.courier.admin.setCourierRole.useMutation({ onSuccess: async () => { toast.success("Courier role updated."); await users.refetch(); }, onError: (error) => toast.error(error.message) });
  const createBooking = trpc.courier.create.useMutation({ onSuccess: async (result) => { toast.success(`Booking created · ${result.trackingNumber}`); setBookingOpen(false); await Promise.all([utils.courier.list.invalidate(), utils.courier.dashboard.invalidate()]); }, onError: (error) => toast.error(error.message) });

  function submitTracking(event: React.FormEvent) {
    event.preventDefault();
    const value = trackInput.trim().toUpperCase();
    if (!/^CP[A-F0-9]{10}$/.test(value)) { toast.error("Enter a valid tracking reference, for example CP12AB34CD56."); return; }
    setTrackRequest(value);
  }

  return <div className="courier-app">
    <header className="app-header">
      <a href="#home" className="app-brand"><span className="logo-mark"><Package size={19} /></span><span>waypoint<span className="brand-light"> courier</span></span></a>
      <nav className="top-nav"><a className="active" href="#overview">Overview</a><a href="#shipments">Shipments</a><a href="#tracking">Track parcel</a>{isAdmin && <a href="#team">Team</a>}</nav>
      <div className="header-user">{auth.isAuthenticated ? <><span className="signed-in-name">{auth.user?.name || "Signed in"}</span><button className="icon-button" onClick={() => auth.logout().then(() => toast.success("Signed out.")).catch(() => toast.error("Could not sign out."))} aria-label="Sign out"><LogOut size={17} /></button></> : <button className="login-button" onClick={() => startLogin()}>Sign in / create account <ArrowRight size={15} /></button>}</div>
    </header>

    <main className="app-main" id="home">
      <div className="page-heading" id="overview"><div><div className="crumb">OPERATIONS <span>/</span> OVERVIEW</div><h1>{isStaff ? "Parcel operations" : "Your parcel desk"}</h1><p>{isStaff ? "Keep every shipment moving, from booking to doorstep." : "Book a shipment or check the latest delivery progress."}</p></div><button className="primary-button" onClick={() => auth.isAuthenticated ? setBookingOpen(true) : startLogin()}><Plus size={17} /> Book a parcel</button></div>

      {!auth.isAuthenticated && <section className="login-callout"><div className="callout-icon"><ShieldCheck size={21} /></div><div><b>Sign in to book and manage parcels</b><p>Use your account to create bookings and view your shipment history. Sign-in is handled securely by Manus.</p></div><button onClick={() => startLogin()}>Sign in / create account <ArrowRight size={15} /></button></section>}

      <section className="metric-row" aria-label="Shipment summary">
        <div className="metric-card"><div className="metric-top"><span>ALL SHIPMENTS</span><Box size={17} /></div><strong>{auth.isAuthenticated ? (dashboard.data?.total ?? "—") : "—"}</strong><small>{isStaff ? "Across the operation" : "Your bookings"}</small></div>
        <div className="metric-card"><div className="metric-top"><span>IN PROGRESS</span><Truck size={17} /></div><strong>{auth.isAuthenticated ? (dashboard.data?.active ?? "—") : "—"}</strong><small>Not yet delivered</small></div>
        <div className="metric-card"><div className="metric-top"><span>DELIVERED</span><PackageCheck size={17} /></div><strong>{auth.isAuthenticated ? (dashboard.data?.delivered ?? "—") : "—"}</strong><small>Completed deliveries</small></div>
        <div className="metric-card service-card"><div className="metric-top"><span>ACCOUNT ACCESS</span><ShieldCheck size={17} /></div><strong className="service-good">{auth.isAuthenticated ? "Connected" : "Sign in required"}</strong><small>{auth.isAuthenticated ? "Your account is ready for parcel actions" : "Sign in to create and view bookings"}</small></div>
      </section>

      <div className="workspace-grid">
        <section className="panel shipments-panel" id="shipments">
          <div className="panel-heading"><div><h2>{isStaff ? "Shipment register" : "Recent shipments"}</h2><p>{isStaff ? "Search and update parcel movement." : "Your parcel bookings and current status."}</p></div><span className="record-count">{auth.isAuthenticated ? `${parcels.data?.length ?? 0} records` : "Sign in to view"}</span></div>
          <div className="table-tools"><label className="search-box"><Search size={16} /><input aria-label="Search parcels" placeholder="Search tracking ID or recipient" value={queryText} onChange={(event) => setQueryText(event.target.value)} /></label><label className="filter-select"><Filter size={14} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={13} /></label></div>
          {!auth.isAuthenticated ? <div className="empty-state"><span><Package size={22} /></span><b>Your shipment register awaits sign-in</b><p>Parcel information is private to your account.</p></div> : parcels.isLoading ? <div className="empty-state">Loading shipment records…</div> : parcels.isError ? <div className="empty-state error-state">Could not load parcel records. Refresh to try again.</div> : parcels.data?.length ? <div className="shipment-list"><div className="table-head"><span>TRACKING / RECIPIENT</span><span>BOOKED</span><span>STATUS</span><span>ACTION</span></div>{parcels.data.map((parcel) => <div className="shipment-row" key={parcel.id}><div className="tracking-cell"><b>{parcel.trackingNumber}</b><span>{parcel.recipientName}</span></div><span className="date-cell">{dateText(parcel.createdAt)}</span><StatusBadge status={parcel.status} /><div className="row-action">{isStaff && NEXT_STATUS[parcel.status] ? <button onClick={() => updateStatus.mutate({ parcelId: parcel.id, status: NEXT_STATUS[parcel.status] as never })} disabled={updateStatus.isPending}>Advance <ArrowDownRight size={13} /></button> : <a href="#tracking" onClick={() => { setTrackInput(parcel.trackingNumber); setTrackRequest(parcel.trackingNumber); }}>Track <ArrowRight size={13} /></a>}</div></div>)}</div> : <div className="empty-state"><span><Package size={22} /></span><b>{queryText || statusFilter ? "No matching shipments" : "No parcel bookings yet"}</b><p>{queryText || statusFilter ? "Try another search or status filter." : "Create a booking to see shipments here."}</p>{!queryText && !statusFilter && auth.isAuthenticated && <button onClick={() => setBookingOpen(true)}>Book your first parcel <Plus size={14} /></button>}</div>}
        </section>

        <aside className="side-column">
          <section className="track-card" id="tracking"><div className="track-icon"><MapPin size={18} /></div><div className="tiny-label">PARCEL LOOKUP</div><h2>Where is it now?</h2><p>Enter a tracking reference for the latest recorded movement.</p><form className="track-form" onSubmit={submitTracking}><input value={trackInput} onChange={(event) => setTrackInput(event.target.value)} placeholder="e.g. CP12AB34CD56" aria-label="Tracking reference" /><button type="submit" aria-label="Find parcel"><ArrowRight size={17} /></button></form>{trackRequest && tracking.isFetching && <div className="track-result">Looking up parcel…</div>}{trackRequest && tracking.isError && !tracking.isFetching && <div className="track-result track-error">{tracking.error.message}</div>}{tracking.data && <div className="track-result"><div className="track-result-head"><b>{tracking.data.trackingNumber}</b><StatusBadge status={tracking.data.status} /></div><div className="timeline">{tracking.data.timeline.map((event, index) => <div className="timeline-event" key={`${event.status}-${event.createdAt}-${index}`}><i className={index === 0 ? "latest" : ""} /><div><b>{STATUS_LABEL[event.status] ?? event.status}</b>{event.location && <span>{event.location}</span>}<small>{new Date(event.createdAt).toLocaleString()}</small></div></div>)}</div></div>}</section>
          <section className="workflow-card"><div className="workflow-label">PARCEL JOURNEY</div><div className="journey-step"><span className="journey-number">01</span><div><b>Booking confirmed</b><small>Tracking reference assigned</small></div><Check size={15} className="journey-check" /></div><div className="journey-step"><span className="journey-number">02</span><div><b>In transit</b><small>Staff record each movement</small></div><Clock3 size={15} className="journey-clock" /></div><div className="journey-step last"><span className="journey-number">03</span><div><b>Delivered</b><small>Completion saved to history</small></div><PackageCheck size={15} className="journey-icon" /></div></section>
        </aside>
      </div>

      {isAdmin && <section className="panel team-panel" id="team"><div className="panel-heading"><div><h2><Users size={18} /> Team access</h2><p>Grant courier staff access to operational parcel records.</p></div></div>{users.data?.length ? <div className="team-list">{users.data.map((user) => <div className="team-row" key={user.id}><div className="user-avatar"><UserRound size={16} /></div><div className="team-person"><b>{user.name || user.email || `Account ${user.id}`}</b><span>{user.email || "No email on account"}</span></div><span className="role-pill">{user.role === "admin" ? "Administrator" : user.courierRole}</span>{user.role !== "admin" && <button className="role-action" onClick={() => setCourierRole.mutate({ userId: user.id, courierRole: user.courierRole === "staff" ? "customer" : "staff" })}>{user.courierRole === "staff" ? "Remove staff" : "Make staff"}</button>}</div>)}</div> : <div className="empty-state">No accounts have signed in yet.</div>}</section>}

      <footer className="app-footer"><span>WAYPOINT COURIER · MCSP-232</span><span>Parcel information is shown according to account permissions.</span><span>Secure operations <ShieldCheck size={13} /></span></footer>
    </main>

    {bookingOpen && <BookingDialog busy={createBooking.isPending} onClose={() => setBookingOpen(false)} onSubmit={(data) => createBooking.mutate(data)} />}
  </div>;
}

function BookingDialog({ busy, onClose, onSubmit }: { busy: boolean; onClose: () => void; onSubmit: (data: { senderName: string; senderPhone: string; senderAddress: string; recipientName: string; recipientPhone: string; recipientAddress: string; parcelDescription: string; weightGrams: number; serviceLevel: "standard" | "express" }) => void }) {
  const [form, setForm] = useState({ senderName: "", senderPhone: "", senderAddress: "", recipientName: "", recipientPhone: "", recipientAddress: "", parcelDescription: "", weightGrams: "", serviceLevel: "standard" as "standard" | "express" });
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const weight = Number(form.weightGrams);
    if (!Number.isInteger(weight) || weight < 1 || weight > 100000) { toast.error("Enter parcel weight in grams (1–100000)."); return; }
    onSubmit({ ...form, weightGrams: weight });
  }
  return <div className="dialog-backdrop" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><section className="booking-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-title"><div className="dialog-header"><div><div className="tiny-label">NEW SHIPMENT</div><h2 id="booking-title">Book a parcel</h2></div><button className="close-button" onClick={onClose} aria-label="Close booking form"><X size={18} /></button></div><form onSubmit={submit}><div className="form-section-title">SENDER DETAILS</div><div className="form-grid"><label>Full name<input required minLength={2} maxLength={160} value={form.senderName} onChange={(e) => update("senderName", e.target.value)} /></label><label>Phone number<input required type="tel" minLength={7} maxLength={32} value={form.senderPhone} onChange={(e) => update("senderPhone", e.target.value)} /></label><label className="full-field">Pickup address<textarea required minLength={8} maxLength={2000} rows={2} value={form.senderAddress} onChange={(e) => update("senderAddress", e.target.value)} /></label></div><div className="form-section-title">RECIPIENT DETAILS</div><div className="form-grid"><label>Full name<input required minLength={2} maxLength={160} value={form.recipientName} onChange={(e) => update("recipientName", e.target.value)} /></label><label>Phone number<input required type="tel" minLength={7} maxLength={32} value={form.recipientPhone} onChange={(e) => update("recipientPhone", e.target.value)} /></label><label className="full-field">Delivery address<textarea required minLength={8} maxLength={2000} rows={2} value={form.recipientAddress} onChange={(e) => update("recipientAddress", e.target.value)} /></label></div><div className="form-section-title">PARCEL DETAILS</div><div className="form-grid"><label>Contents description<input required minLength={2} maxLength={240} value={form.parcelDescription} onChange={(e) => update("parcelDescription", e.target.value)} /></label><label>Weight (grams)<input required type="number" min={1} max={100000} step={1} value={form.weightGrams} onChange={(e) => update("weightGrams", e.target.value)} /></label><label className="full-field">Service level<select value={form.serviceLevel} onChange={(e) => update("serviceLevel", e.target.value as "standard" | "express")}><option value="standard">Standard</option><option value="express">Express</option></select></label></div><div className="dialog-actions"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={busy}>{busy ? "Saving…" : "Create booking"} <ArrowRight size={15} /></button></div></form></section></div>;
}
