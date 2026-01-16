
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, 
  Bus, 
  Users, 
  MapPin, 
  Ticket, 
  TrendingUp, 
  ShieldCheck, 
  Database, 
  Plus, 
  Search, 
  Bell, 
  UserCircle, 
  Menu, 
  ChevronRight, 
  Power, 
  Play, 
  Pause, 
  CheckCircle2, 
  Smartphone, 
  Wallet,
  ArrowRightLeft,
  Filter,
  MoreVertical,
  AlertCircle,
  ExternalLink,
  History,
  CloudOff,
  RefreshCw,
  X,
  Wifi,
  Zap
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// --- Types ---

type SMSStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';

interface Sacco {
  id: string;
  name: string;
  code: string;
  branches: number;
  vehicles: number;
}

interface Vehicle {
  id: string;
  regNo: string;
  route: string;
  branchId: string;
  status: 'ACTIVE' | 'MAINTENANCE' | 'IDLE';
}

interface Operator {
  id: string;
  name: string;
  role: 'CONDUCTOR' | 'DRIVER';
  trustScore: number;
  credits: number;
  status: 'ONLINE' | 'OFFLINE';
}

interface Trip {
  id: string;
  vehicleId: string;
  route: string;
  startTime: string;
  state: 'START' | 'PAUSED' | 'COMPLETED';
  tickets: number;
  revenue: number;
}

interface TicketRecord {
  id: string;
  tripId: string;
  operatorId: string;
  fare: number;
  timestamp: string;
  smsStatus: SMSStatus;
  customerPhone: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

// --- Shared Components ---

interface CardProps {
  children?: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>
    {children}
  </div>
);

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  pulse?: boolean;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', pulse = false }) => {
  const styles = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-rose-100 text-rose-700',
    info: 'bg-blue-100 text-blue-700',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1.5 ${styles[variant]}`}>
      {pulse && <span className={`w-1.5 h-1.5 rounded-full bg-current animate-pulse`} />}
      {children}
    </span>
  );
};

const Toast = ({ notification, onClose }: { notification: Notification, onClose: (id: string) => void }) => {
  const bgColor = {
    info: 'bg-blue-600',
    warning: 'bg-amber-500',
    error: 'bg-rose-600',
    success: 'bg-emerald-600'
  }[notification.type];

  return (
    <div className={`${bgColor} text-white p-4 rounded-xl shadow-2xl flex gap-3 items-start animate-in slide-in-from-right duration-300 mb-2 w-80 pointer-events-auto`}>
      <div className="mt-1">
        {notification.type === 'error' ? <AlertCircle size={20} /> : <Bell size={20} />}
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-sm">{notification.title}</h4>
        <p className="text-xs opacity-90">{notification.message}</p>
      </div>
      <button onClick={() => onClose(notification.id)} className="opacity-70 hover:opacity-100">
        <X size={16} />
      </button>
    </div>
  );
};

// --- Mock Data ---

const MOCK_SACCOS: Sacco[] = [
  { id: '1', name: 'LyncTrans SACCO', code: 'LTX001', branches: 5, vehicles: 45 },
  { id: '2', name: 'Metro Mobility', code: 'MET092', branches: 3, vehicles: 22 },
];

const INITIAL_REVENUE_DATA = [
  { name: 'Mon', revenue: 45000, tickets: 320 },
  { name: 'Tue', revenue: 52000, tickets: 380 },
  { name: 'Wed', revenue: 48000, tickets: 350 },
  { name: 'Thu', revenue: 61000, tickets: 420 },
  { name: 'Fri', revenue: 55000, tickets: 400 },
  { name: 'Sat', revenue: 38000, tickets: 280 },
  { name: 'Sun', revenue: 32000, tickets: 220 },
];

// --- Simulation Hook ---

const useLiveSimulation = () => {
  const [totalRevenue, setTotalRevenue] = useState(2450000);
  const [activeTrips, setActiveTrips] = useState(1240);
  const [ticketsIssued, setTicketsIssued] = useState(18500);
  const [recentTickets, setRecentTickets] = useState<TicketRecord[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((title: string, message: string, type: Notification['type'] = 'info') => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [{ id, title, message, type }, ...prev]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate live ticket purchase
      const isNewTicket = Math.random() > 0.4;
      if (isNewTicket) {
        const fare = [30, 50, 80, 100, 150][Math.floor(Math.random() * 5)];
        setTotalRevenue(prev => prev + fare);
        setTicketsIssued(prev => prev + 1);
        
        const newTicket: TicketRecord = {
          id: `TK-${Math.floor(100000 + Math.random() * 900000)}`,
          tripId: 'TRIP-101',
          operatorId: `OP-${Math.floor(Math.random() * 10)}`,
          fare,
          timestamp: new Date().toLocaleTimeString(),
          smsStatus: 'PENDING',
          customerPhone: `+254 7${Math.floor(10000000 + Math.random() * 90000000)}`
        };

        setRecentTickets(prev => [newTicket, ...prev].slice(0, 15));

        // Simulate SMS Status transition after 2s
        setTimeout(() => {
          setRecentTickets(prev => prev.map(t => 
            t.id === newTicket.id ? { ...t, smsStatus: 'SENT' } : t
          ));
        }, 1500);

        // Simulate SMS Delivered after 4s
        setTimeout(() => {
          setRecentTickets(prev => prev.map(t => 
            t.id === newTicket.id ? { ...t, smsStatus: 'DELIVERED' } : t
          ));
        }, 3500);
      }

      // Simulate System Alerts
      if (Math.random() > 0.95) {
        addNotification('System Alert', 'Peak hour detected on Westlands route. Increasing operator availability.', 'info');
      }
      if (Math.random() > 0.98) {
        addNotification('Fraud Alert', 'Suspicious activity detected at Branch 04. Manual audit required.', 'warning');
      }

    }, 3000);

    return () => clearInterval(interval);
  }, [addNotification]);

  return {
    totalRevenue,
    activeTrips,
    ticketsIssued,
    recentTickets,
    notifications,
    removeNotification,
    addNotification
  };
};

// --- Admin Dashboard Module ---

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const { totalRevenue, activeTrips, ticketsIssued, recentTickets, notifications, removeNotification } = useLiveSimulation();

  interface SidebarItemProps {
    icon: any;
    label: string;
  }

  const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(label)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        activeTab === label ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium text-sm">{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Toast Container */}
      <div className="fixed bottom-20 right-8 z-[60] pointer-events-none">
        {notifications.map(n => <Toast key={n.id} notification={n} onClose={removeNotification} />)}
      </div>

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col gap-8 hidden lg:flex">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Zap size={24} fill="currentColor" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">LyncApp MOS</span>
        </div>

        <nav className="flex flex-col gap-1">
          <SidebarItem icon={TrendingUp} label="Overview" />
          <SidebarItem icon={Users} label="SACCOs & Branches" />
          <SidebarItem icon={Bus} label="Vehicles & Crew" />
          <SidebarItem icon={ArrowRightLeft} label="Trips" />
          <SidebarItem icon={Ticket} label="Tickets & Logs" />
          <SidebarItem icon={ShieldCheck} label="Trust Analytics" />
          <SidebarItem icon={Wallet} label="Incentives" />
          <SidebarItem icon={Database} label="Web3 Anchoring" />
        </nav>

        <div className="mt-auto border-t border-slate-100 pt-6">
          <div className="bg-slate-50 p-4 rounded-xl flex items-center gap-3">
            <UserCircle className="text-slate-400" size={32} />
            <div>
              <p className="text-sm font-semibold text-slate-900">System Admin</p>
              <p className="text-xs text-slate-500">Connected</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-slate-900">{activeTab}</h1>
            <Badge variant="info" pulse>LIVE SYNC</Badge>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Global search..." 
                className="bg-slate-50 border-none rounded-full pl-10 pr-4 py-2 text-sm w-64 focus:ring-2 focus:ring-indigo-500" 
              />
            </div>
            <button className="relative p-2 text-slate-500 hover:bg-slate-50 rounded-full">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        <div className="p-8 overflow-y-auto">
          {activeTab === 'Overview' && (
            <div className="space-y-8 max-w-7xl mx-auto">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Revenue', value: `KES ${(totalRevenue / 1000).toFixed(1)}k`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Active Trips', value: activeTrips.toLocaleString(), icon: Bus, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { label: 'Tickets Issued', value: ticketsIssued.toLocaleString(), icon: Ticket, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'System Health', value: '99.9%', icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50' },
                ].map((stat, i) => (
                  <Card key={i} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                        <stat.icon size={24} />
                      </div>
                      <Badge variant="success">LIVE</Badge>
                    </div>
                    <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                    <h3 className="text-2xl font-black text-slate-900 mt-1 tabular-nums transition-all duration-300">
                      {stat.value}
                    </h3>
                  </Card>
                ))}
              </div>

              {/* Live Activity Feed */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-6 overflow-hidden flex flex-col h-[500px]">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="font-bold text-slate-900">Live Ticket Stream</h3>
                      <p className="text-xs text-slate-400">Real-time SMS ticketing logs</p>
                    </div>
                    <button className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                      <ExternalLink size={12} /> View All
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-1">
                    {recentTickets.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2 opacity-50">
                        <RefreshCw className="animate-spin" size={32} />
                        <p className="text-sm font-medium">Connecting to MOS Core...</p>
                      </div>
                    ) : (
                      <table className="w-full text-left">
                        <thead className="sticky top-0 bg-white text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                          <tr>
                            <th className="pb-3 px-2">Ticket</th>
                            <th className="pb-3 px-2">Amount</th>
                            <th className="pb-3 px-2">Phone</th>
                            <th className="pb-3 px-2 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {recentTickets.map((t, i) => (
                            <tr key={t.id} className={`group animate-in fade-in slide-in-from-top-2 duration-500 ${i === 0 ? 'bg-indigo-50/50' : ''}`}>
                              <td className="py-3 px-2 text-xs font-mono font-bold text-slate-900">{t.id}</td>
                              <td className="py-3 px-2 text-sm font-bold text-slate-700">KES {t.fare}</td>
                              <td className="py-3 px-2 text-xs text-slate-500">{t.customerPhone}</td>
                              <td className="py-3 px-2 text-right">
                                <Badge variant={t.smsStatus === 'DELIVERED' ? 'success' : t.smsStatus === 'PENDING' ? 'warning' : 'info'} pulse={t.smsStatus === 'PENDING'}>
                                  {t.smsStatus}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </Card>

                <Card className="p-6 h-[500px] flex flex-col">
                  <div className="mb-6">
                    <h3 className="font-bold text-slate-900">Branch Performance</h3>
                    <p className="text-xs text-slate-400">Live revenue distribution</p>
                  </div>
                  <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'B-01', rev: 4500 },
                        { name: 'B-02', rev: 5200 },
                        { name: 'B-03', rev: 3100 },
                        { name: 'B-04', rev: 2800 },
                        { name: 'B-05', rev: 1900 },
                      ]}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                        <Tooltip />
                        <Bar dataKey="rev" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Live WebSocket Latency</span>
                      <span className="font-bold text-emerald-500">12ms</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab !== 'Overview' && (
            <div className="flex items-center justify-center h-[60vh] text-slate-400 flex-col gap-4">
               <div className="bg-slate-100 p-6 rounded-full">
                 <LayoutDashboard size={48} className="opacity-20" />
               </div>
               <p className="font-medium">{activeTab} module is active and synced.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// --- Operator Terminal Module ---

const OperatorTerminal = () => {
  const [step, setStep] = useState<'LOGIN' | 'SETUP' | 'HOME' | 'TICKET'>('LOGIN');
  const [isOnline, setIsOnline] = useState(true);
  const [tripState, setTripState] = useState<'STOPPED' | 'RUNNING' | 'PAUSED'>('STOPPED');
  const [pin, setPin] = useState('');
  const [fare, setFare] = useState(100);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const { addNotification: dashNotify } = useLiveSimulation();

  const addLocalNotification = (title: string, message: string, type: Notification['type'] = 'info') => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [{ id, title, message, type }, ...prev]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const handleIssueTicket = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addLocalNotification('Ticket Issued', `KES ${fare} SMS sent successfully.`, 'success');
    }, 1200);
  };

  interface MobileFrameProps {
    children?: React.ReactNode;
    title?: string;
  }

  const MobileFrame: React.FC<MobileFrameProps> = ({ children, title }) => (
    <div className="w-full max-w-[380px] h-[780px] bg-[#000] rounded-[3.5rem] p-4 shadow-2xl relative border-[10px] border-[#1a1a1a]">
       <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-[#1a1a1a] rounded-b-2xl z-20"></div>
       <div className="w-full h-full bg-slate-50 rounded-[2.8rem] overflow-hidden flex flex-col shadow-inner">
          {title && (
            <div className="bg-white px-6 pt-12 pb-4 border-b border-slate-100 flex justify-between items-center sticky top-0 z-10">
              <h2 className="font-black text-slate-900 tracking-tight">{title}</h2>
              <div className="flex gap-2 items-center">
                {!isOnline && <CloudOff size={16} className="text-amber-500 animate-pulse" />}
                <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
              </div>
            </div>
          )}
          
          {/* Mobile Notifications Area */}
          <div className="absolute top-20 left-4 right-4 z-50 pointer-events-none flex flex-col gap-2">
            {notifications.map(n => (
              <div key={n.id} className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-xl flex gap-3 animate-in slide-in-from-top-4 duration-300 pointer-events-auto">
                <div className="bg-indigo-500 p-1.5 rounded-lg h-fit"><Bell size={14} /></div>
                <div>
                  <h4 className="font-bold text-xs">{n.title}</h4>
                  <p className="text-[10px] opacity-80">{n.message}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {children}
          </div>

          {step !== 'LOGIN' && step !== 'SETUP' && (
            <div className="bg-white border-t border-slate-100 px-6 py-4 flex justify-around pb-8">
               <button onClick={() => setStep('HOME')} className={`flex flex-col items-center gap-1.5 transition-colors ${step === 'HOME' ? 'text-indigo-600' : 'text-slate-400'}`}>
                 <div className={`p-2 rounded-xl ${step === 'HOME' ? 'bg-indigo-50' : ''}`}>
                   <Bus size={22} />
                 </div>
                 <span className="text-[10px] font-extrabold uppercase tracking-widest">Trip</span>
               </button>
               <button onClick={() => setStep('TICKET')} className={`flex flex-col items-center gap-1.5 transition-colors ${step === 'TICKET' ? 'text-indigo-600' : 'text-slate-400'}`}>
                 <div className={`p-2 rounded-xl ${step === 'TICKET' ? 'bg-indigo-50' : ''}`}>
                   <Ticket size={22} />
                 </div>
                 <span className="text-[10px] font-extrabold uppercase tracking-widest">Issue</span>
               </button>
               <button className="flex flex-col items-center gap-1.5 text-slate-400">
                 <div className="p-2 rounded-xl">
                   <Wallet size={22} />
                 </div>
                 <span className="text-[10px] font-extrabold uppercase tracking-widest">Wallet</span>
               </button>
            </div>
          )}
       </div>
    </div>
  );

  if (step === 'LOGIN') {
    return (
      <MobileFrame>
        <div className="flex flex-col items-center justify-center h-full px-8 text-center bg-indigo-600 text-white relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl"></div>
          
          <div className="bg-white/20 p-6 rounded-[2.5rem] mb-8 backdrop-blur-sm">
            <Smartphone size={48} className="text-white" />
          </div>
          <h1 className="text-4xl font-black mb-1 tracking-tighter">LyncApp</h1>
          <p className="text-indigo-100 font-bold opacity-80 mb-12 uppercase tracking-[0.2em] text-xs">Operator Terminal</p>
          
          <div className="w-full space-y-4 relative z-10">
            <input 
              type="password" 
              placeholder="ENTER PIN" 
              className="w-full bg-white/10 border-2 border-white/20 rounded-2xl py-5 text-center text-3xl tracking-[1em] focus:bg-white/20 focus:border-white transition-all placeholder:text-indigo-200 outline-none"
              maxLength={4}
              value={pin}
              onChange={e => setPin(e.target.value)}
            />
            <button 
              disabled={pin.length < 4}
              onClick={() => setStep('SETUP')}
              className="w-full bg-white text-indigo-600 font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
            >
              SECURE LOGIN
            </button>
          </div>
          <div className="mt-12 flex items-center gap-2 bg-indigo-700/50 px-4 py-2 rounded-full">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <p className="text-[10px] font-black uppercase tracking-widest">System Ready</p>
          </div>
        </div>
      </MobileFrame>
    );
  }

  if (step === 'SETUP') {
    return (
      <MobileFrame title="Terminal Setup">
        <div className="p-6 space-y-8">
          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] ml-1">Assigned SACCO</label>
            <div className="space-y-3">
              {MOCK_SACCOS.map(s => (
                <button 
                  key={s.id} 
                  onClick={() => setStep('HOME')}
                  className="w-full bg-white border-2 border-slate-100 p-5 rounded-3xl flex items-center justify-between hover:border-indigo-500 hover:shadow-lg transition-all text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl">
                      {s.name[0]}
                    </div>
                    <div>
                      <span className="font-black text-slate-800 block text-lg">{s.name}</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{s.code} • {s.vehicles} Vehicles</span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-300" />
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-indigo-50 p-6 rounded-[2.5rem] border border-indigo-100 flex flex-col items-center text-center">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white mb-4">
              <ShieldCheck size={24} />
            </div>
            <h4 className="font-black text-indigo-900 mb-1">Secure Activation</h4>
            <p className="text-xs text-indigo-600 font-medium opacity-80 leading-relaxed">
              Your device is being anchored to the Web3 MOS Backend for verifiable auditing.
            </p>
          </div>
        </div>
      </MobileFrame>
    );
  }

  return (
    <MobileFrame title={step === 'HOME' ? 'Route Tracking' : 'Issue Ticket'}>
      {step === 'HOME' ? (
        <div className="p-6 space-y-6">
          <div className="relative overflow-hidden p-8 rounded-[2.5rem] bg-indigo-600 text-white shadow-2xl">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <Bus size={120} />
             </div>
             <p className="text-indigo-100 text-[10px] font-black uppercase tracking-[0.2em] mb-3">Active Vehicle</p>
             <h2 className="text-4xl font-black mb-4">KCB 123A</h2>
             <div className="flex gap-2">
                <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                   <span className="text-[10px] font-black uppercase">Online</span>
                </div>
                <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2">
                   <ShieldCheck size={12} className="text-indigo-200" />
                   <span className="text-[10px] font-black uppercase">Verified</span>
                </div>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
               <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Tickets</p>
               <p className="text-3xl font-black text-slate-800 tabular-nums">124</p>
            </div>
            <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
               <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Revenue</p>
               <p className="text-3xl font-black text-slate-800 tabular-nums">4.2k</p>
            </div>
          </div>

          <div className="space-y-4">
            {tripState === 'STOPPED' ? (
              <button 
                onClick={() => {
                  setTripState('RUNNING');
                  addLocalNotification('Trip Started', 'Route R-101 is now active. SYNCING...', 'info');
                }}
                className="w-full bg-emerald-500 text-white font-black py-6 rounded-[2rem] flex items-center justify-center gap-4 shadow-xl shadow-emerald-200 active:scale-95 transition-all"
              >
                <div className="bg-white/20 p-2 rounded-xl">
                  <Play fill="currentColor" size={24} />
                </div>
                START TRIP
              </button>
            ) : (
              <div className="flex gap-4">
                 <button 
                  onClick={() => setTripState(tripState === 'RUNNING' ? 'PAUSED' : 'RUNNING')}
                  className="flex-1 bg-amber-400 text-white font-black py-6 rounded-[2rem] flex items-center justify-center gap-2 shadow-xl shadow-amber-100 active:scale-95 transition-all"
                >
                  {tripState === 'RUNNING' ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} />}
                  {tripState === 'RUNNING' ? 'PAUSE' : 'RESUME'}
                </button>
                <button 
                  onClick={() => setTripState('STOPPED')}
                  className="flex-1 bg-rose-500 text-white font-black py-6 rounded-[2rem] flex items-center justify-center gap-2 shadow-xl shadow-rose-100 active:scale-95 transition-all"
                >
                  <Power size={24} />
                  END
                </button>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Recent Logs</h3>
              <Badge variant="info" pulse>LIVE</Badge>
            </div>
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0 group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                      <Ticket size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-800">KES {80 + i * 20}.00</p>
                      <p className="text-[10px] text-slate-400 font-bold">14:2{i} PM • DELIVERED</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-slate-300" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="space-y-3">
             <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Route Segment</label>
             <button className="w-full bg-white border-2 border-slate-100 p-5 rounded-[2rem] flex items-center justify-between shadow-sm hover:border-indigo-500 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                    <MapPin size={16} />
                  </div>
                  <span className="font-black text-slate-800">CBD to Westlands</span>
                </div>
                <ChevronRight size={18} className="text-slate-300" />
             </button>
           </div>

           <div className="space-y-4">
             <label className="text-xs font-black text-slate-400 uppercase tracking-widest text-center block">Fixed Fare Selection</label>
             <div className="grid grid-cols-3 gap-3">
               {[30, 50, 80, 100, 150, 200].map(f => (
                 <button 
                  key={f}
                  onClick={() => setFare(f)}
                  className={`py-5 rounded-2xl font-black transition-all ${fare === f ? 'bg-indigo-600 text-white shadow-xl scale-105' : 'bg-white text-slate-500 border-2 border-slate-100 hover:border-indigo-200'}`}
                 >
                   {f}
                 </button>
               ))}
             </div>
           </div>

           <div className="space-y-3">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Recipient Number</label>
              <div className="relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"><Smartphone size={20} /></div>
                <input 
                  type="tel" 
                  placeholder="07XX XXX XXX" 
                  className="w-full bg-white border-2 border-slate-100 p-5 pl-14 rounded-[2rem] text-xl font-black focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-200"
                />
              </div>
           </div>

           <button 
            disabled={loading}
            onClick={handleIssueTicket}
            className="w-full bg-indigo-600 text-white font-black py-6 rounded-[2.5rem] flex items-center justify-center gap-4 shadow-2xl shadow-indigo-100 active:scale-95 transition-all disabled:bg-slate-300"
          >
            {loading ? <RefreshCw className="animate-spin" size={24} /> : <div className="bg-white/20 p-2 rounded-xl"><Ticket size={24} /></div>}
            {loading ? 'SYNCING...' : `SEND KES ${fare} TICKET`}
          </button>
          
          <div className="flex flex-col items-center gap-4 pt-4">
             <div className="flex gap-4">
               <button onClick={() => setIsOnline(!isOnline)} className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors">
                  {isOnline ? <Wifi size={14} className="text-emerald-500"/> : <CloudOff size={14} className="text-amber-500"/>}
                  {isOnline ? 'Network: Strong' : 'Go Online'}
               </button>
             </div>
             <p className="text-[9px] text-slate-300 font-medium text-center max-w-[200px] leading-relaxed">
               All transactions are cryptographically signed and archived on the LyncApp MOS ledger.
             </p>
          </div>
        </div>
      )}
    </MobileFrame>
  );
};

// --- Main App Entry ---

export default function LyncAppMOS() {
  const [view, setView] = useState<'ADMIN' | 'OPERATOR'>('ADMIN');

  return (
    <div className="relative min-h-screen">
      {/* Role Switcher Toggle (Floating) */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-white/90 backdrop-blur-md p-1.5 rounded-full shadow-2xl border border-slate-200 flex gap-1">
        <button 
          onClick={() => setView('ADMIN')}
          className={`px-8 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${view === 'ADMIN' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Control Panel
        </button>
        <button 
          onClick={() => setView('OPERATOR')}
          className={`px-8 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${view === 'OPERATOR' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Terminal View
        </button>
      </div>

      {view === 'ADMIN' ? (
        <AdminDashboard />
      ) : (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8 relative overflow-hidden">
           {/* Decorative Background for Terminal View */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] -z-10"></div>
           <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] -z-10"></div>
           
           <div className="flex flex-col lg:flex-row items-center gap-16 max-w-6xl w-full">
              <OperatorTerminal />
              
              <div className="hidden lg:block flex-1 text-white space-y-10 animate-in fade-in slide-in-from-right-12 duration-1000">
                <div className="space-y-4">
                  <Badge variant="info" pulse>SYSTEM ACTIVE</Badge>
                  <h2 className="text-6xl font-black tracking-tighter leading-[1.1]">
                    Operational <br />
                    <span className="text-indigo-400">Excellence.</span>
                  </h2>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-md">
                    Enterprise-grade mobility management with real-time sync, offline-first reliability, and Web3-backed auditing.
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-indigo-400 border border-white/10">
                      <Zap size={24} fill="currentColor" />
                    </div>
                    <h4 className="font-black text-lg">Instant Sync</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">WebSocket protocol ensures 15ms latency across all branch terminals.</p>
                  </div>
                  <div className="space-y-3">
                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-emerald-400 border border-white/10">
                      <ShieldCheck size={24} />
                    </div>
                    <h4 className="font-black text-lg">Trust Engine</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">Dynamic credit allocation based on verifiable operator behavior.</p>
                  </div>
                </div>

                <div className="pt-8 border-t border-white/10 flex items-center gap-6">
                  <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-black">
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs font-bold text-slate-500">
                    <span className="text-white">450+ Operators</span> currently active across 8 regions.
                  </p>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
