import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  LogOut, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  LayoutDashboard,
  PlusCircle,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface User {
  uid: string;
  displayName: string;
  photoURL: string;
}

interface Week {
  id: string;
  title: string;
  startDate?: string;
  endDate?: string;
  userId: string;
  createdAt: string;
}

interface ActionItem {
  id: string;
  date?: string;
  title: string;
  keyResult?: string;
  action?: string;
  status: 'Done' | 'In progress' | 'Fail';
  userId: string;
  weekId: string;
  createdAt: string;
}

const StatusBadge = ({ status }: { status: ActionItem['status'] }) => {
  const styles = {
    'Done': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'In progress': 'bg-amber-100 text-amber-700 border-amber-200',
    'Fail': 'bg-rose-100 text-rose-700 border-rose-200',
  };

  const icons = {
    'Done': <CheckCircle2 size={14} />,
    'In progress': <Clock size={14} />,
    'Fail': <XCircle size={14} />,
  };

  return (
    <span className={cn("px-2 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 w-fit", styles[status])}>
      {icons[status]}
      {status}
    </span>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState<Week | null>(null);
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [isAddingWeek, setIsAddingWeek] = useState(false);
  const [isAddingAction, setIsAddingAction] = useState(false);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('dga_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Load weeks
  useEffect(() => {
    if (!user) {
      setWeeks([]);
      return;
    }
    const storedWeeks = localStorage.getItem(`dga_weeks_${user.uid}`);
    if (storedWeeks) {
      setWeeks(JSON.parse(storedWeeks));
    }
  }, [user]);

  // Load actions
  useEffect(() => {
    if (!user || !selectedWeek) {
      setActions([]);
      return;
    }
    const storedActions = localStorage.getItem(`dga_actions_${selectedWeek.id}`);
    if (storedActions) {
      setActions(JSON.parse(storedActions));
    } else {
      setActions([]);
    }
  }, [user, selectedWeek]);

  const handleLogin = () => {
    const mockUser = {
      uid: 'local-user-123',
      displayName: 'Local User',
      photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
    };
    localStorage.setItem('dga_user', JSON.stringify(mockUser));
    setUser(mockUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('dga_user');
    setUser(null);
    setSelectedWeek(null);
  };

  const addWeek = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    const formData = new FormData(e.currentTarget);
    const newWeek: Week = {
      id: Date.now().toString(),
      title: formData.get('title') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
      userId: user.uid,
      createdAt: new Date().toISOString()
    };

    const updatedWeeks = [newWeek, ...weeks];
    setWeeks(updatedWeeks);
    localStorage.setItem(`dga_weeks_${user.uid}`, JSON.stringify(updatedWeeks));
    setIsAddingWeek(false);
  };

  const addAction = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !selectedWeek) return;

    const formData = new FormData(e.currentTarget);
    const newAction: ActionItem = {
      id: Date.now().toString(),
      title: formData.get('title') as string,
      date: formData.get('date') as string,
      keyResult: formData.get('keyResult') as string,
      action: formData.get('action') as string,
      status: formData.get('status') as ActionItem['status'],
      userId: user.uid,
      weekId: selectedWeek.id,
      createdAt: new Date().toISOString()
    };

    const updatedActions = [...actions, newAction];
    setActions(updatedActions);
    localStorage.setItem(`dga_actions_${selectedWeek.id}`, JSON.stringify(updatedActions));
    setIsAddingAction(false);
  };

  const updateActionStatus = (actionId: string, newStatus: ActionItem['status']) => {
    if (!selectedWeek) return;
    const updatedActions = actions.map(a => a.id === actionId ? { ...a, status: newStatus } : a);
    setActions(updatedActions);
    localStorage.setItem(`dga_actions_${selectedWeek.id}`, JSON.stringify(updatedActions));
  };

  const deleteWeek = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    const updatedWeeks = weeks.filter(w => w.id !== id);
    setWeeks(updatedWeeks);
    localStorage.setItem(`dga_weeks_${user.uid}`, JSON.stringify(updatedWeeks));
    localStorage.removeItem(`dga_actions_${id}`);
    if (selectedWeek?.id === id) setSelectedWeek(null);
  };

  const deleteAction = (id: string) => {
    if (!selectedWeek) return;
    const updatedActions = actions.filter(a => a.id !== id);
    setActions(updatedActions);
    localStorage.setItem(`dga_actions_${selectedWeek.id}`, JSON.stringify(updatedActions));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100"
        >
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-200">
            <LayoutDashboard className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Action Plan Tracker for DGACademy</h1>
          <p className="text-slate-500 mb-8">Organize your goals, track your progress, and achieve your weekly milestones. (Local Storage Mode)</p>
          <button 
            onClick={handleLogin}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-3"
          >
            Start Tracking
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setSelectedWeek(null)}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <LayoutDashboard className="text-white" size={18} />
            </div>
            <span className="font-bold text-lg hidden sm:block">DGACademy Tracker</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-slate-200" />
              <span className="text-sm font-medium hidden md:block">{user.displayName}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!selectedWeek ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Your Weekly Plans</h2>
                  <p className="text-slate-500">Select a week to manage your actions</p>
                </div>
                <button 
                  onClick={() => setIsAddingWeek(true)}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-sm"
                >
                  <Plus size={20} />
                  New Week
                </button>
              </div>

              {weeks.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="text-slate-300" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-1">No weeks created yet</h3>
                  <p className="text-slate-500 mb-6">Start by creating your first weekly action plan.</p>
                  <button 
                    onClick={() => setIsAddingWeek(true)}
                    className="text-indigo-600 font-medium hover:underline"
                  >
                    Create a week now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {weeks.map((week) => (
                    <motion.div
                      key={week.id}
                      layoutId={week.id}
                      onClick={() => setSelectedWeek(week)}
                      className="group bg-white border border-slate-200 rounded-xl p-5 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all relative"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <Calendar size={20} />
                        </div>
                        <button 
                          onClick={(e) => deleteWeek(week.id, e)}
                          className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <h3 className="font-bold text-lg text-slate-900 mb-1">{week.title}</h3>
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        {week.startDate && week.endDate ? (
                          <>
                            {format(new Date(week.startDate), 'MMM d')} - {format(new Date(week.endDate), 'MMM d, yyyy')}
                          </>
                        ) : (
                          <span>Created {format(new Date(week.createdAt), 'MMM d, yyyy')}</span>
                        )}
                      </div>
                      <div className="mt-4 flex items-center text-indigo-600 text-sm font-medium">
                        View Plan <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="week-detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <button 
                onClick={() => setSelectedWeek(null)}
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6 transition-colors group"
              >
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
              </button>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">{selectedWeek.title}</h2>
                  <p className="text-slate-500">
                    {selectedWeek.startDate && selectedWeek.endDate ? (
                      `${format(new Date(selectedWeek.startDate), 'MMMM d')} - ${format(new Date(selectedWeek.endDate), 'MMMM d, yyyy')}`
                    ) : 'Weekly Action Plan'}
                  </p>
                </div>
                <button 
                  onClick={() => setIsAddingAction(true)}
                  className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-md hover:shadow-lg"
                >
                  <PlusCircle size={20} />
                  Add Action Item
                </button>
              </div>

              {actions.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <PlusCircle className="text-slate-300" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-1">No action items yet</h3>
                  <p className="text-slate-500 mb-6">Define your goals and actions for this week.</p>
                  <button 
                    onClick={() => setIsAddingAction(true)}
                    className="bg-slate-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors"
                  >
                    Add First Item
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {actions.map((item) => (
                    <motion.div 
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                          <div className="flex items-center gap-3">
                            <div className="text-sm font-semibold text-slate-400 bg-slate-50 px-2 py-1 rounded">
                              {item.date ? format(new Date(item.date), 'EEE, MMM d') : 'No Date'}
                            </div>
                            <h4 className="text-lg font-bold text-slate-900">{item.title}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <select 
                              value={item.status}
                              onChange={(e) => updateActionStatus(item.id, e.target.value as ActionItem['status'])}
                              className="text-sm border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50"
                            >
                              <option value="In progress">In progress</option>
                              <option value="Done">Done</option>
                              <option value="Fail">Fail</option>
                            </select>
                            <button 
                              onClick={() => deleteAction(item.id)}
                              className="p-2 text-slate-300 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Key Result</label>
                            <p className="text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 min-h-[60px]">
                              {item.keyResult || 'No key result defined'}
                            </p>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Action Plan</label>
                            <p className="text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 min-h-[60px]">
                              {item.action || 'No action steps defined'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-slate-50 flex justify-end">
                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isAddingWeek && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-xl font-bold">Create New Week</h3>
                <button onClick={() => setIsAddingWeek(false)} className="text-slate-400 hover:text-slate-600">
                  <XCircle size={24} />
                </button>
              </div>
              <form onSubmit={addWeek} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Week Title</label>
                  <input 
                    name="title" 
                    required 
                    placeholder="e.g. Week 12: Q1 Goals"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                    <input 
                      name="startDate" 
                      type="date" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                    <input 
                      name="endDate" 
                      type="date" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>
                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsAddingWeek(false)}
                    className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Create Week
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isAddingAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-xl font-bold">Add Action Item</h3>
                <button onClick={() => setIsAddingAction(false)} className="text-slate-400 hover:text-slate-600">
                  <XCircle size={24} />
                </button>
              </div>
              <form onSubmit={addAction} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                    <input 
                      name="title" 
                      required 
                      placeholder="What needs to be done?"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                    <input 
                      name="date" 
                      type="date" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <select 
                      name="status"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    >
                      <option value="In progress">In progress</option>
                      <option value="Done">Done</option>
                      <option value="Fail">Fail</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Key Result (Expected Outcome)</label>
                    <textarea 
                      name="keyResult" 
                      rows={3}
                      placeholder="What is the measurable outcome?"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Action (Steps to take)</label>
                    <textarea 
                      name="action" 
                      rows={3}
                      placeholder="How will you achieve this?"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                    />
                  </div>
                </div>
                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsAddingAction(false)}
                    className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Add Item
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
