import React, { useState, useMemo, useEffect } from 'react';
import { Practice, WorkflowState, DashboardStats, StateHistory } from './types';
import KanbanBoard from './components/KanbanBoard';
import Dashboard from './components/Dashboard';
import PracticeModal from './components/PracticeModal';
import { Plus, LayoutDashboard, Kanban, CreditCard, Wallet, Menu } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<'kanban' | 'dashboard'>('kanban');
  const [practices, setPractices] = useState<Practice[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPractice, setEditingPractice] = useState<Practice | undefined>(undefined);

  // Initialize with some dummy data if empty
  useEffect(() => {
    if (practices.length === 0) {
      const initialPractices: Practice[] = [
        {
          id: '1',
          clientName: 'Rossi Costruzioni SRL',
          description: 'Finanziamento per nuovi macchinari',
          amount: 150000,
          commissionRate: 2.5,
          invoiceSent: false,
          actors: [],
          banks: ['Intesa'],
          status: WorkflowState.ANALYSIS,
          createdAt: Date.now() - 86400000 * 5,
          history: [
            { state: WorkflowState.TO_CONTACT, timestamp: Date.now() - 86400000 * 5 },
            { state: WorkflowState.ANALYSIS, timestamp: Date.now() - 86400000 * 2 }
          ],
          documents: [],
          aiAnalysis: "Analisi preliminare positiva. L'azienda ha un buon rating creditizio."
        },
        {
          id: '2',
          clientName: 'Verdi Ristorazione',
          description: 'Liquidità per ristrutturazione locali',
          amount: 50000,
          commissionRate: 3.0,
          invoiceSent: true,
          actors: [],
          banks: ['IFIS', 'Altro'],
          status: WorkflowState.TO_CONTACT,
          createdAt: Date.now(),
          history: [{ state: WorkflowState.TO_CONTACT, timestamp: Date.now() }],
          documents: []
        }
      ];
      setPractices(initialPractices);
    }
  }, []);

  // -- Actions --

  const handleSavePractice = (practice: Practice) => {
    setPractices(prev => {
      const exists = prev.find(p => p.id === practice.id);
      if (exists) {
        // Update logic: Check if status changed to update history
        let newHistory = [...practice.history];
        if (practice.status !== exists.status) {
          newHistory.push({ state: practice.status, timestamp: Date.now() });
        }
        return prev.map(p => p.id === practice.id ? { ...practice, history: newHistory } : p);
      } else {
        // Create logic
        return [...prev, practice];
      }
    });
    setEditingPractice(undefined);
  };

  const handleStatusChange = (id: string, newStatus: WorkflowState) => {
    setPractices(prev => prev.map(p => {
      if (p.id === id && p.status !== newStatus) {
        return {
          ...p,
          status: newStatus,
          history: [...p.history, { state: newStatus, timestamp: Date.now() }]
        };
      }
      return p;
    }));
  };

  const openNewPracticeModal = () => {
    setEditingPractice(undefined);
    setIsModalOpen(true);
  };

  const openEditPracticeModal = (practice: Practice) => {
    setEditingPractice(practice);
    setIsModalOpen(true);
  };

  // -- Stats Calculation --
  
  const stats: DashboardStats = useMemo(() => {
    const totalCommission = practices.reduce((sum, p) => sum + (p.amount * (p.commissionRate / 100)), 0);

    // Calculate Avg Days per State
    const stateDurations: Record<string, number[]> = {};
    
    practices.forEach(p => {
      // Sort history by time
      const sortedHistory = [...p.history].sort((a, b) => a.timestamp - b.timestamp);
      
      for (let i = 0; i < sortedHistory.length; i++) {
        const entry = sortedHistory[i];
        const nextEntry = sortedHistory[i + 1];
        
        const endTime = nextEntry ? nextEntry.timestamp : Date.now();
        const durationDays = (endTime - entry.timestamp) / (1000 * 60 * 60 * 24);

        if (!stateDurations[entry.state]) stateDurations[entry.state] = [];
        stateDurations[entry.state].push(durationDays);
      }
    });

    const avgDaysPerState: Record<string, number> = {};
    Object.keys(stateDurations).forEach(state => {
      const vals = stateDurations[state];
      avgDaysPerState[state] = vals.reduce((a, b) => a + b, 0) / vals.length;
    });

    // Calculate Avg Cycle Time (only for practices in Resolution or KO)
    const closedPractices = practices.filter(p => p.status === WorkflowState.RESOLUTION || p.status === WorkflowState.KO);
    let totalCycleTime = 0;
    
    closedPractices.forEach(p => {
        const start = p.history[0]?.timestamp || p.createdAt;
        const end = p.history[p.history.length - 1]?.timestamp || Date.now();
        totalCycleTime += (end - start) / (1000 * 60 * 60 * 24);
    });

    const avgCycleTime = closedPractices.length > 0 ? totalCycleTime / closedPractices.length : 0;

    // Additional KPIs
    const totalClosed = closedPractices.length;
    const wins = practices.filter(p => p.status === WorkflowState.RESOLUTION).length;
    const winRate = totalClosed > 0 ? (wins / totalClosed) * 100 : 0;

    const activePractices = practices.filter(p => p.status !== WorkflowState.RESOLUTION && p.status !== WorkflowState.KO);
    const activeVolume = activePractices.reduce((sum, p) => sum + p.amount, 0);

    // Pie Chart Data: Practices by Status
    const practicesByStatus = practices.reduce((acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    // Pie Chart Data: Volume by Bank
    const volumeByBank: Record<string, number> = {};
    practices.forEach(p => {
        if (p.banks && p.banks.length > 0) {
            // Split amount if multiple banks? Let's just attribute full amount to first bank for simplicity or divide it.
            // Simpler: Attribute full amount to each tagged bank for "Exposure" logic, or split. 
            // Let's split evenly for the pie chart.
            const splitAmount = p.amount / p.banks.length;
            p.banks.forEach(b => {
                volumeByBank[b] = (volumeByBank[b] || 0) + splitAmount;
            });
        } else {
            volumeByBank['Non Assegnata'] = (volumeByBank['Non Assegnata'] || 0) + p.amount;
        }
    });

    return {
      totalCommission,
      avgDaysPerState,
      avgCycleTime,
      winRate,
      activeVolume,
      practicesByStatus,
      volumeByBank
    };
  }, [practices]);

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900 pb-20 md:pb-0">
      
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex-col justify-between hidden md:flex sticky top-0 h-screen z-30">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-gray-100">
             <div className="bg-indigo-600 text-white p-1.5 rounded-lg mr-2">
                <CreditCard size={20} />
             </div>
             <span className="text-xl font-bold tracking-tight">FinFlow</span>
          </div>

          <nav className="p-4 space-y-2">
            <button
              onClick={() => setView('kanban')}
              className={`w-full flex items-center p-3 rounded-lg transition-all ${
                view === 'kanban' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Kanban size={20} className="mr-3" />
              <span>Pipeline</span>
            </button>
            <button
              onClick={() => setView('dashboard')}
              className={`w-full flex items-center p-3 rounded-lg transition-all ${
                view === 'dashboard' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <LayoutDashboard size={20} className="mr-3" />
              <span>Dashboard</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-gray-100">
            <p className="text-xs text-gray-400">Utente connesso</p>
            <p className="text-sm font-medium text-gray-700">Consultant Admin</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 shadow-sm z-20 sticky top-0">
          <div className="flex flex-col gap-3">
            
            <div className="flex items-center justify-between">
                 {/* Mobile Logo */}
                 <div className="flex items-center md:hidden">
                    <div className="bg-indigo-600 text-white p-1 rounded-md mr-2">
                        <CreditCard size={16} />
                    </div>
                    <span className="text-lg font-bold">FinFlow</span>
                 </div>

                 {/* Desktop Title */}
                 <div className="hidden md:block">
                     {view === 'dashboard' ? (
                        <h1 className="text-xl font-bold text-gray-800">Dashboard Economica</h1>
                     ) : (
                        <div className="flex items-center gap-3">
                           <h1 className="text-xl font-bold text-gray-800">Workflow</h1>
                           <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full font-medium border border-gray-200">
                             {practices.length} Pratiche
                           </span>
                        </div>
                     )}
                 </div>

                 {/* New Practice Button (Mobile & Desktop) */}
                 <button
                    onClick={openNewPracticeModal}
                    className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg font-medium shadow-md transition-all active:scale-95 text-sm md:text-base"
                >
                    <Plus size={18} className="mr-1" />
                    <span>Nuova</span>
                </button>
            </div>

            {/* Total Commission Banner */}
            <div className="flex items-center justify-between bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg border border-emerald-100 shadow-sm w-full">
                <div className="flex items-center gap-2">
                   <Wallet size={16} className="text-emerald-600"/>
                   <span className="text-xs font-medium uppercase tracking-wide text-emerald-600">Commissioni Tot:</span>
                </div>
                <span className="font-bold text-emerald-800 text-lg">€ {stats.totalCommission.toLocaleString('it-IT', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 relative w-full">
          {view === 'kanban' ? (
            <KanbanBoard 
              practices={practices} 
              onPracticeClick={openEditPracticeModal}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <div className="p-4 md:p-6 w-full">
               <div className="max-w-6xl mx-auto">
                <Dashboard stats={stats} />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-around items-center h-16 z-40 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <button
          onClick={() => setView('kanban')}
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
            view === 'kanban' ? 'text-indigo-600' : 'text-gray-500'
          }`}
        >
          <Kanban size={22} />
          <span className="text-[10px] font-medium">Pipeline</span>
        </button>
        <button
          onClick={() => setView('dashboard')}
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
            view === 'dashboard' ? 'text-indigo-600' : 'text-gray-500'
          }`}
        >
          <LayoutDashboard size={22} />
          <span className="text-[10px] font-medium">Dashboard</span>
        </button>
      </div>

      {/* Modal */}
      <PracticeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        practice={editingPractice}
        onSave={handleSavePractice}
      />
    </div>
  );
};

export default App;