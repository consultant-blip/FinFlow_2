import React, { useState, useEffect, useRef } from 'react';
import { Practice, WorkflowState, Actor, Bank } from '../types';
import { ACTORS, BANKS, WORKFLOW_STATES } from '../constants';
import { analyzeDocument } from '../services/geminiService';
import { X, Upload, Sparkles, FileText, Trash2, Check, AlertTriangle, File, Paperclip, Calendar, Clock, ReceiptEuro, ArrowLeft } from 'lucide-react';

interface PracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  practice?: Practice;
  onSave: (practice: Practice) => void;
}

const PracticeModal: React.FC<PracticeModalProps> = ({ isOpen, onClose, practice, onSave }) => {
  const [formData, setFormData] = useState<Partial<Practice>>({
    clientName: '',
    description: '',
    amount: 0,
    commissionRate: 0,
    invoiceSent: false,
    actors: [],
    banks: [],
    status: WorkflowState.TO_CONTACT,
    documents: [],
    aiAnalysis: ''
  });
  
  const [customBank, setCustomBank] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (practice) {
      setFormData({ ...practice });
    } else {
      setFormData({
        id: crypto.randomUUID(),
        clientName: '',
        description: '',
        amount: 0,
        commissionRate: 0,
        invoiceSent: false,
        actors: [],
        banks: [],
        status: WorkflowState.TO_CONTACT,
        createdAt: Date.now(),
        history: [{ state: WorkflowState.TO_CONTACT, timestamp: Date.now() }],
        documents: [],
        aiAnalysis: ''
      });
    }
  }, [practice, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateStr = e.target.value; // YYYY-MM-DD
    if (dateStr) {
      const newTimestamp = new Date(dateStr).getTime();
      setFormData(prev => ({ ...prev, createdAt: newTimestamp }));
    }
  };

  const handleActorToggle = (actor: Actor) => {
    setFormData(prev => {
      const current = prev.actors || [];
      return {
        ...prev,
        actors: current.includes(actor) ? current.filter(a => a !== actor) : [...current, actor]
      };
    });
  };

  const handleBankToggle = (bank: string) => {
    setFormData(prev => {
      const current = prev.banks || [];
      return {
        ...prev,
        banks: current.includes(bank) ? current.filter(b => b !== bank) : [...current, bank]
      };
    });
  };

  const addCustomBank = () => {
    if (customBank && !formData.banks?.includes(customBank)) {
      setFormData(prev => ({ ...prev, banks: [...(prev.banks || []), customBank] }));
      setCustomBank('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const readFile = (file: File): Promise<{name: string, content: string, mimeType: string}> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64String = event.target?.result as string;
          // Remove data URL prefix for API
          const base64Content = base64String.split(',')[1];
          resolve({
            name: file.name,
            content: base64Content,
            mimeType: file.type
          });
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
      });
    };

    try {
      const newDocs = await Promise.all(Array.from(files).map(readFile));
      setFormData(prev => ({
        ...prev,
        documents: [...(prev.documents || []), ...newDocs]
      }));
    } catch (error) {
      console.error("Error processing files:", error);
      alert("Errore durante il caricamento dei file. Riprova.");
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const runAIAnalysis = async () => {
    if (!formData.documents || formData.documents.length === 0) return;
    
    setIsAnalyzing(true);
    const doc = formData.documents[formData.documents.length - 1];
    
    const result = await analyzeDocument(doc.content, doc.mimeType);
    setFormData(prev => ({ ...prev, aiAnalysis: result }));
    setIsAnalyzing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as Practice);
    onClose();
  };

  const commissionAmount = (formData.amount || 0) * ((formData.commissionRate || 0) / 100);
  
  const dateValue = formData.createdAt 
    ? new Date(formData.createdAt).toISOString().split('T')[0] 
    : new Date().toISOString().split('T')[0];

  return (
    // Mobile: fixed inset-0 (full screen). Desktop: standard modal overlay
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center md:p-4 overflow-hidden">
      <div className="bg-white md:rounded-2xl w-full h-full md:h-auto md:max-w-4xl md:max-h-[90vh] shadow-2xl flex flex-col animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10 shrink-0">
          <div className="flex items-center gap-3">
             <button onClick={onClose} className="md:hidden p-1 -ml-2 text-gray-500">
                <ArrowLeft size={24} />
             </button>
             <h2 className="text-xl md:text-2xl font-bold text-gray-800 truncate">
               {practice ? 'Modifica Pratica' : 'Nuova Pratica'}
             </h2>
          </div>
          <button onClick={onClose} className="hidden md:block p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-6 md:space-y-8 flex-1 overflow-y-auto">
          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            
            <div className="col-span-1">
               <label className="block text-sm font-medium text-gray-700 mb-1">Stato Attuale</label>
               <select 
                  name="status" 
                  value={formData.status} 
                  onChange={handleChange}
                  className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 font-medium"
               >
                 {WORKFLOW_STATES.map(s => (
                   <option key={s} value={s}>{s}</option>
                 ))}
               </select>
            </div>
            
            <div className="col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Inserimento</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar size={16} className="text-gray-400" />
                </div>
                <input
                  type="date"
                  name="createdAt"
                  value={dateValue}
                  onChange={handleDateChange}
                  className="w-full pl-10 p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome Cliente</label>
              <input
                type="text"
                name="clientName"
                required
                value={formData.clientName}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Es. Mario Rossi SRL"
              />
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione Richiesta</label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Dettagli sull'operazione..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Importo (€)</label>
                  <input
                    type="number"
                    name="amount"
                    min="0"
                    value={formData.amount}
                    onChange={handleNumberChange}
                    className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Comm. (%)</label>
                  <input
                    type="number"
                    name="commissionRate"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.commissionRate}
                    onChange={handleNumberChange}
                    className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
            </div>

            <div className="col-span-1 md:col-span-2 flex flex-col sm:flex-row gap-4">
                <div className="flex-1 bg-gray-50 p-4 rounded-lg flex justify-between items-center border border-gray-200">
                   <span className="font-medium text-gray-600 text-sm md:text-base">Commissione Stimata:</span>
                   <span className="text-lg md:text-xl font-bold text-green-700">€ {commissionAmount.toLocaleString('it-IT', { minimumFractionDigits: 2 })}</span>
                </div>
                
                {/* Invoice Sent Toggle */}
                <div 
                  className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${formData.invoiceSent ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}
                  onClick={() => setFormData(prev => ({ ...prev, invoiceSent: !prev.invoiceSent }))}
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${formData.invoiceSent ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-400'}`}>
                            <ReceiptEuro size={20} />
                        </div>
                        <span className={`font-medium text-sm md:text-base ${formData.invoiceSent ? 'text-green-800' : 'text-gray-600'}`}>
                            {formData.invoiceSent ? 'Fattura Emessa' : 'Da Fatturare'}
                        </span>
                    </div>
                    {formData.invoiceSent && <Check size={20} className="text-green-600" />}
                </div>
            </div>
          </div>

          <div className="h-px bg-gray-200" />

          {/* Actors & Banks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Attori Coinvolti</label>
              <div className="space-y-2">
                {ACTORS.map(actor => (
                  <label key={actor} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.actors?.includes(actor)}
                      onChange={() => handleActorToggle(actor)}
                      className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-gray-700">{actor}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Banche Destinatarie</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {BANKS.filter(b => b !== Bank.OTHER).map(bank => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => handleBankToggle(bank)}
                    className={`px-3 py-1.5 text-sm rounded-full transition-colors border ${
                      formData.banks?.includes(bank)
                        ? 'bg-blue-100 border-blue-300 text-blue-800 font-medium'
                        : 'bg-white border-gray-300 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {bank}
                  </button>
                ))}
                {formData.banks?.filter(b => !Object.values(Bank).includes(b as Bank)).map(custom => (
                   <button
                   key={custom}
                   type="button"
                   onClick={() => handleBankToggle(custom)}
                   className="px-3 py-1.5 text-sm rounded-full bg-blue-100 border border-blue-300 text-blue-800 font-medium flex items-center gap-1"
                 >
                   {custom} <X size={12} />
                 </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={customBank}
                  onChange={(e) => setCustomBank(e.target.value)}
                  placeholder="Nome altra banca..."
                  className="flex-1 p-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-indigo-500"
                />
                <button type="button" onClick={addCustomBank} className="bg-gray-800 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-900">Aggiungi</button>
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-200" />
          
          {/* Documents & AI */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <FileText className="text-indigo-500" /> Documenti & AI
              </h3>
            </div>
            
            <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-6 text-center transition-colors hover:bg-slate-100">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  accept="application/pdf,image/*" 
                  onChange={handleFileUpload}
                  className="hidden" 
                  multiple 
                />
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white border border-gray-300 text-gray-700 px-4 py-3 rounded-lg shadow-sm hover:shadow-md flex flex-col md:flex-row items-center gap-3 mx-auto transition-all font-medium w-full md:w-auto justify-center"
                >
                  <Upload size={20} className="text-indigo-500" />
                  <span>Carica Documenti</span>
                </button>
                <p className="text-xs text-gray-500 mt-3">Carica bilanci, visure o altri documenti.</p>
            </div>

            {formData.documents && formData.documents.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Paperclip size={14}/> File Caricati ({formData.documents.length})
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {formData.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white p-3 border rounded-lg shadow-sm hover:border-indigo-300 transition-colors">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="bg-red-50 p-2 rounded text-red-600 flex-shrink-0">
                            <File size={18} />
                          </div>
                          <span className="text-sm text-gray-700 truncate font-medium">{doc.name}</span>
                        </div>
                        <button 
                        type="button"
                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors"
                        onClick={() => setFormData(prev => ({ ...prev, documents: prev.documents?.filter((_, i) => i !== idx)}))}
                        >
                          <Trash2 size={16} />
                        </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
                <button 
                  type="button" 
                  disabled={isAnalyzing || !formData.documents?.length}
                  onClick={runAIAnalysis}
                  className={`
                    w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-all shadow-md
                    ${isAnalyzing || !formData.documents?.length ? 'bg-indigo-300 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 hover:shadow-lg'}
                  `}
                >
                    {isAnalyzing ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                        Analisi...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Analizza con Gemini
                      </>
                    )}
                </button>
            </div>

            {formData.aiAnalysis && (
              <div className="bg-white border border-indigo-100 rounded-xl overflow-hidden shadow-sm mt-4 ring-4 ring-indigo-50/50">
                  <div className="bg-indigo-50 px-5 py-3 border-b border-indigo-100 flex items-center gap-2">
                    <Sparkles size={18} className="text-indigo-600"/>
                    <h4 className="text-indigo-900 font-semibold">Report Analisi AI</h4>
                  </div>
                  <div className="p-6 prose prose-sm prose-indigo max-w-none text-gray-700 whitespace-pre-line leading-relaxed">
                    {formData.aiAnalysis}
                  </div>
              </div>
            )}
          </div>
          
          <div className="h-px bg-gray-200" />
          
          {/* History Timeline */}
          {formData.history && formData.history.length > 0 && (
            <div className="space-y-4 pb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                   <Clock className="text-indigo-500" /> Storico Stati
                </h3>
                <div className="relative pl-6 border-l-2 border-gray-200 space-y-6 ml-2">
                    {formData.history.map((entry, idx) => (
                        <div key={idx} className="relative">
                            <span className="absolute -left-[29px] top-1 h-3 w-3 rounded-full bg-indigo-600 ring-4 ring-white"></span>
                            <div>
                                <p className="font-semibold text-gray-800">{entry.state}</p>
                                <p className="text-xs text-gray-500">
                                    {new Date(entry.timestamp).toLocaleString('it-IT', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          )}

        </form>

        {/* Footer */}
        <div className="p-4 md:p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-none md:rounded-b-2xl sticky bottom-0 shrink-0">
          <button type="button" onClick={onClose} className="hidden md:block px-5 py-2.5 text-gray-700 hover:bg-gray-200 rounded-lg font-medium transition-colors">
            Annulla
          </button>
          <button 
            onClick={handleSubmit} 
            className="w-full md:w-auto px-5 py-2.5 bg-gray-900 text-white hover:bg-black rounded-lg font-medium transition-all shadow-lg shadow-gray-300/50"
          >
            Salva Pratica
          </button>
        </div>
      </div>
    </div>
  );
};

export default PracticeModal;