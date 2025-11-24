import React from 'react';
import { Practice, WorkflowState } from '../types';
import { WORKFLOW_STATES, STATE_COLORS } from '../constants';
import { MoreHorizontal, GripVertical, Clock } from 'lucide-react';

interface KanbanBoardProps {
  practices: Practice[];
  onPracticeClick: (practice: Practice) => void;
  onStatusChange: (practiceId: string, newStatus: WorkflowState) => void;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ practices, onPracticeClick, onStatusChange }) => {
  
  const handleDragStart = (e: React.DragEvent, practiceId: string) => {
    e.dataTransfer.setData('practiceId', practiceId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e: React.DragEvent, status: WorkflowState) => {
    const practiceId = e.dataTransfer.getData('practiceId');
    if (practiceId) {
      onStatusChange(practiceId, status);
    }
  };

  // Helper to calculate days in current state
  const getDaysInCurrentState = (practice: Practice) => {
    if (!practice.history || practice.history.length === 0) return 0;
    const lastEntry = practice.history[practice.history.length - 1];
    const diffTime = Math.abs(Date.now() - lastEntry.timestamp);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays;
  };

  return (
    // Mobile: Scroll Snap Horizontal. Desktop: Standard Flex
    <div className="flex overflow-x-auto snap-x snap-mandatory md:snap-none p-4 md:p-6 gap-4 items-start min-h-[calc(100vh-140px)]">
      {WORKFLOW_STATES.map((state) => (
        <div 
          key={state}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, state)}
          // Mobile: min-w-[85vw] (show one col + peek). Desktop: w-80 fixed
          className="flex-shrink-0 min-w-[85vw] md:min-w-[320px] md:w-80 flex flex-col rounded-xl bg-gray-100/50 border border-gray-200/60 snap-center"
        >
          {/* Column Header */}
          <div className={`p-3 border-b border-gray-200 rounded-t-xl flex justify-between items-center bg-white flex-shrink-0 sticky top-0 z-10`}>
             <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getHeaderColor(state)}`}></div>
                <h3 className="font-semibold text-gray-700 text-sm">{state}</h3>
             </div>
             <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full font-medium">
               {practices.filter(p => p.status === state).length}
             </span>
          </div>

          {/* Cards Container */}
          <div className="p-2 space-y-2 min-h-[100px]">
             {practices
               .filter(p => p.status === state)
               .map(practice => {
                 const daysInState = getDaysInCurrentState(practice);
                 const isLongStay = daysInState > 10; 

                 return (
                   <div
                     key={practice.id}
                     draggable
                     onDragStart={(e) => handleDragStart(e, practice.id)}
                     onClick={() => onPracticeClick(practice)}
                     className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-all group relative active:cursor-grabbing active:scale-95"
                   >
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                          {practice.clientName.substring(0, 3)}
                        </span>
                        
                        {/* Mobile Status Tag */}
                        <div className={`md:hidden px-2 py-0.5 rounded text-[10px] font-semibold border ${STATE_COLORS[practice.status]}`}>
                           {practice.status}
                        </div>

                        {/* Hidden on mobile usually, visible on desktop hover */}
                        <GripVertical size={14} className="text-gray-300 hidden md:block opacity-0 group-hover:opacity-100" />
                      </div>
                      
                      <h4 className="font-bold text-gray-800 text-sm mb-1 leading-tight">{practice.clientName}</h4>
                      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{practice.description}</p>
                      
                      <div className="flex justify-between items-end pt-2 border-t border-gray-50 mt-2">
                         <div>
                           <span className="font-semibold text-gray-900 text-sm block">€ {practice.amount.toLocaleString()}</span>
                           <span className="text-[10px] text-gray-400 font-medium">Comm: {practice.commissionRate}%</span>
                         </div>
                         
                         <div className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border ${
                           isLongStay 
                             ? 'bg-amber-50 text-amber-700 border-amber-100' 
                             : 'bg-gray-50 text-gray-500 border-gray-100'
                         }`}>
                            <Clock size={10} />
                            <span className="font-medium">{daysInState}gg</span>
                         </div>
                      </div>
                   </div>
                 );
               })}
               
               {practices.filter(p => p.status === state).length === 0 && (
                 <div className="h-20 flex items-center justify-center text-gray-400 text-xs italic border-2 border-dashed border-gray-200 rounded-lg">
                   Vuoto
                 </div>
               )}
          </div>
        </div>
      ))}
      {/* Spacer for right side scrolling on mobile */}
      <div className="w-4 md:hidden flex-shrink-0"></div>
    </div>
  );
};

const getHeaderColor = (state: WorkflowState): string => {
  switch (state) {
    case WorkflowState.TO_CONTACT: return 'bg-gray-400';
    case WorkflowState.CONTRACT_TO_SIGN: return 'bg-blue-400';
    case WorkflowState.CONTRACT_SIGNED: return 'bg-indigo-500';
    case WorkflowState.ANALYSIS: return 'bg-purple-500';
    case WorkflowState.SENT_TO_BANK: return 'bg-yellow-500';
    case WorkflowState.RESOLUTION: return 'bg-green-500';
    case WorkflowState.KO: return 'bg-red-500';
    default: return 'bg-gray-400';
  }
}

export default KanbanBoard;