import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { DashboardStats, WorkflowState } from '../types';
import { Euro, TrendingUp, Clock, AlertCircle, Percent, Target, Briefcase } from 'lucide-react';
import { STATE_COLORS, WORKFLOW_STATES } from '../constants';

interface DashboardProps {
  stats: DashboardStats;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const chartData = Object.entries(stats.avgDaysPerState).map(([state, days]) => ({
    name: state,
    days: parseFloat((days as number).toFixed(1)),
  }));

  const pieDataStatus = Object.entries(stats.practicesByStatus || {}).map(([name, value]) => ({ name, value }));
  const pieDataBank = Object.entries(stats.volumeByBank || {}).map(([name, value]) => ({ name, value }));

  // Helper to shorten state names for XAxis
  const formatXAxis = (tickItem: string) => {
    if (tickItem.length > 8) return tickItem.substring(0, 6) + '..';
    return tickItem;
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      
      {/* KPI Cards Grid - Stack on mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Commissions */}
        <div className="bg-white p-4 lg:p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-green-100 rounded-full text-green-600 flex-shrink-0">
            <Euro size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-xs lg:text-sm text-gray-500 font-medium truncate">Totale Commissioni</p>
            <h3 className="text-xl lg:text-2xl font-bold text-gray-900 truncate">
              € {stats.totalCommission.toLocaleString('it-IT', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </h3>
          </div>
        </div>

        {/* Card 2: Active Volume */}
        <div className="bg-white p-4 lg:p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-100 rounded-full text-purple-600 flex-shrink-0">
            <Briefcase size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-xs lg:text-sm text-gray-500 font-medium truncate">Volume in Pipeline</p>
            <h3 className="text-xl lg:text-2xl font-bold text-gray-900 truncate">
              € {stats.activeVolume?.toLocaleString('it-IT', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </h3>
          </div>
        </div>

        {/* Card 3: Win Rate */}
        <div className="bg-white p-4 lg:p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-orange-100 rounded-full text-orange-600 flex-shrink-0">
            <Target size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-xs lg:text-sm text-gray-500 font-medium truncate">Win Rate (Conv.)</p>
            <h3 className="text-xl lg:text-2xl font-bold text-gray-900 truncate">
              {stats.winRate?.toFixed(1)}%
            </h3>
          </div>
        </div>

        {/* Card 4: Avg Cycle Time */}
        <div className="bg-white p-4 lg:p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-full text-blue-600 flex-shrink-0">
            <Clock size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-xs lg:text-sm text-gray-500 font-medium truncate">Tempo Medio Ciclo</p>
            <h3 className="text-xl lg:text-2xl font-bold text-gray-900 truncate">
              {stats.avgCycleTime.toFixed(0)} <span className="text-sm font-normal text-gray-500">gg</span>
            </h3>
          </div>
        </div>
      </div>

      {/* Main Bar Chart */}
      <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock size={18} />
            Giorni Medi di Permanenza per Stato
        </h3>
        <div className="h-[250px] md:h-[300px] w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 10 }} 
                  tickFormatter={formatXAxis} 
                  interval={0}
                  stroke="#9ca3af"
                />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="days" radius={[4, 4, 0, 0]}>
                   {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#6366f1" />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <AlertCircle size={32} className="mb-2 opacity-50"/>
                <p>Dati insufficienti</p>
            </div>
          )}
        </div>
      </div>

      {/* Pie Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Distribution by Status */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wider">Distribuzione Pratiche</h3>
            <div className="h-[250px] w-full">
                {pieDataStatus.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieDataStatus}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {pieDataStatus.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex justify-center items-center h-full text-gray-400 text-sm">Nessun dato</div>
                )}
            </div>
        </div>

        {/* Volume by Bank */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wider">Volume per Banca (€)</h3>
            <div className="h-[250px] w-full">
                {pieDataBank.length > 0 ? (
                     <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                         <Pie
                             data={pieDataBank}
                             cx="50%"
                             cy="50%"
                             innerRadius={60}
                             outerRadius={80}
                             fill="#82ca9d"
                             paddingAngle={5}
                             dataKey="value"
                         >
                             {pieDataBank.map((entry, index) => (
                                 <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                             ))}
                         </Pie>
                         <Tooltip formatter={(value: number) => `€ ${value.toLocaleString()}`} />
                         <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                     </PieChart>
                     </ResponsiveContainer>
                ) : (
                    <div className="flex justify-center items-center h-full text-gray-400 text-sm">Nessun dato</div>
                )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;