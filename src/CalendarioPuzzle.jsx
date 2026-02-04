import React, { useState, useRef } from 'react';
import { Trash2, RotateCcw, Puzzle, GripVertical, Download, Upload, Printer } from 'lucide-react';

const PuzzleCalendar = () => {
  // schedule ahora guardará arrays: { "Lunes-b1": [person1, person2, ...] }
  const [schedule, setSchedule] = useState({});
  const fileInputRef = useRef(null);

  const timeBlocks = [
    { id: 'b1', label: 'Mañana', time: '09:00 - 12:00', color: 'bg-blue-50' },
    { id: 'b2', label: 'Mediodía', time: '12:00 - 13:00', color: 'bg-orange-50' },
    { id: 'b3', label: 'Almuerzo', time: '13:00 - 14:00', color: 'bg-red-50' },
    { id: 'b4', label: 'Tarde', time: '14:00 - 18:00', color: 'bg-indigo-50' },
    { id: 'b5', label: 'Cierre', time: '18:00 - 19:00', color: 'bg-purple-50' },
  ];

  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

  const people = [
    { name: 'Vicky', color: 'bg-pink-500', border: 'border-pink-700' },
    { name: 'Daniel', color: 'bg-blue-500', border: 'border-blue-700' },
    { name: 'Papá', color: 'bg-green-600', border: 'border-green-800' },
    { name: 'Mamá', color: 'bg-purple-500', border: 'border-purple-700' },
    { name: 'Karen', color: 'bg-yellow-500', border: 'border-yellow-700' },
  ];

  const handleDragStart = (e, personName, personColor, personBorder) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ name: personName, color: personColor, border: personBorder }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e, day, blockId) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('text/plain');
    if (data) {
      const item = JSON.parse(data);
      const key = `${day}-${blockId}`;
      
      setSchedule(prev => {
        const currentItems = prev[key] || [];
        
        // Validación: Máximo 4 personas por espacio
        if (currentItems.length >= 4) {
          return prev;
        }

        return {
          ...prev,
          [key]: [...currentItems, item]
        };
      });
    }
  };

  const removeEntry = (key, indexToRemove) => {
    setSchedule(prev => {
      const currentItems = prev[key] || [];
      const newItems = currentItems.filter((_, idx) => idx !== indexToRemove);
      
      if (newItems.length === 0) {
        const newState = { ...prev };
        delete newState[key];
        return newState;
      }
      
      return {
        ...prev,
        [key]: newItems
      };
    });
  };

  const clearAll = () => {
    if (window.confirm('¿Estás seguro de que quieres limpiar todo el tablero?')) {
      setSchedule({});
    }
  };

  // --- Funciones de Exportar, Importar e Imprimir ---

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(schedule, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `calendario-familia-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportTrigger = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        if (typeof importedData === 'object' && importedData !== null) {
            if (Object.keys(schedule).length === 0 || window.confirm('Esto sobrescribirá tu calendario actual. ¿Continuar?')) {
                setSchedule(importedData);
            }
        } else {
            alert('El archivo no parece válido.');
        }
      } catch (error) {
        alert('Error al leer el archivo. Asegúrate de que sea un .json válido.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans p-4 md:p-8 print:bg-white print:p-0">
      {/* Estilos específicos para impresión */}
      <style>{`
        @media print {
          @page {
            size: landscape;
            margin: 0.5cm;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-full-width {
            min-width: 100% !important;
            width: 100% !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #ddd !important;
          }
          /* Ajustar tamaño de fuente para imprimir si es necesario */
          .print-text-sm {
            font-size: 0.8rem;
          }
        }
      `}</style>

      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col xl:flex-row justify-between items-center gap-6 print:mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-600 rounded-xl shadow-lg transform -rotate-3 print:hidden">
            <Puzzle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight print:text-2xl">
            Calendario Rompecabezas
          </h1>
        </div>
        
        {/* Controles (Ocultos al imprimir) */}
        <div className="flex flex-wrap items-center justify-center gap-3 no-print">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors font-medium"
            title="Imprimir calendario"
          >
            <Printer size={18} />
            <span>Imprimir</span>
          </button>

          <div className="w-px h-8 bg-slate-300 mx-2 hidden md:block"></div>

          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 rounded-lg shadow-sm border border-slate-300 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 transition-colors font-medium"
            title="Descargar configuración actual"
          >
            <Download size={18} />
            <span>Guardar</span>
          </button>

          <button 
            onClick={handleImportTrigger}
            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 rounded-lg shadow-sm border border-slate-300 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 transition-colors font-medium"
            title="Cargar configuración desde archivo"
          >
            <Upload size={18} />
            <span>Cargar</span>
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden" 
          />

          <div className="w-px h-8 bg-slate-300 mx-2 hidden md:block"></div>

          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
          >
            <RotateCcw size={18} />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Piezas (Source) - Oculto al imprimir */}
      <div className="max-w-7xl mx-auto bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8 sticky top-4 z-10 shadow-lg border-t-4 border-indigo-500 no-print">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex justify-between">
          <span>Piezas Disponibles (Arrastra hasta 4 por hueco)</span>
        </h2>
        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
          {people.map((person) => (
            <div
              key={person.name}
              draggable
              onDragStart={(e) => handleDragStart(e, person.name, person.color, person.border)}
              className={`
                group relative cursor-grab active:cursor-grabbing
                ${person.color} text-white font-bold py-3 px-6 pr-8
                rounded-lg shadow-md border-b-4 ${person.border}
                transform transition-all hover:-translate-y-1 hover:shadow-lg
                flex items-center gap-2 select-none
              `}
            >
              <GripVertical size={16} className="opacity-50" />
              {person.name}
              <div className={`absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full ${person.color} shadow-sm hidden md:block`} />
            </div>
          ))}
        </div>
      </div>

      {/* Grid Calendario */}
      <div className="max-w-7xl mx-auto overflow-x-auto pb-8 print:overflow-visible print:pb-0">
        <div className="min-w-[900px] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden print-full-width">
          
          {/* Header Row */}
          <div className="grid grid-cols-6 bg-slate-800 text-white sticky top-0 z-0 print:static print:bg-slate-800">
            <div className="p-4 text-center font-bold text-slate-300 border-r border-slate-700 bg-slate-900/50 print:text-black print:bg-slate-200 print:border-slate-400">
              HORARIO
            </div>
            {days.map(day => (
              <div key={day} className="p-4 text-center font-bold tracking-wide uppercase border-r border-slate-700 last:border-0 print:text-black print:border-slate-400">
                {day}
              </div>
            ))}
          </div>

          {/* Time Blocks */}
          {timeBlocks.map((block, index) => (
            <div key={block.id} className="grid grid-cols-6 border-b border-slate-200 last:border-0 min-h-[140px] print:min-h-[100px] print:border-slate-300">
              
              {/* Time Column */}
              <div className={`
                p-4 flex flex-col justify-center items-center text-center border-r border-slate-200 print:border-slate-300
                ${block.color}
              `}>
                <span className="font-bold text-slate-700 text-lg print:text-base">{block.time}</span>
                <span className="text-xs font-semibold text-slate-500 uppercase mt-1 print:text-slate-600">{block.label}</span>
              </div>

              {/* Day Columns (Drop Zones) */}
              {days.map((day) => {
                const key = `${day}-${block.id}`;
                const assignedPeople = schedule[key] || [];
                const isEmpty = assignedPeople.length === 0;
                const isFull = assignedPeople.length >= 4;

                return (
                  <div
                    key={key}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, day, block.id)}
                    className={`
                      relative p-2 border-r border-slate-100 last:border-0 transition-colors print:border-slate-300
                      ${isFull ? 'bg-slate-50' : 'hover:bg-slate-50'}
                      flex flex-col
                    `}
                  >
                    {/* The "Hueco" visual */}
                    <div className={`
                      w-full h-full rounded-xl flex items-center justify-center overflow-hidden
                      ${isEmpty ? 'bg-slate-100/50 border-2 border-dashed border-slate-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)] print:border-slate-200 print:bg-transparent print:shadow-none' : ''}
                      transition-all duration-200
                    `}>
                      
                      {isEmpty && (
                        <div className="text-slate-300 pointer-events-none flex flex-col items-center no-print">
                           <div className="w-8 h-8 rounded-full bg-slate-200/50 mx-auto mb-1" />
                        </div>
                      )}

                      {!isEmpty && (
                        <div className={`
                          w-full h-full p-1
                          grid ${assignedPeople.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} 
                          gap-2 items-stretch content-stretch
                        `}>
                          {assignedPeople.map((person, idx) => (
                            <div 
                              key={idx}
                              className={`
                                relative flex items-center justify-center
                                ${person.color} text-white font-bold
                                ${assignedPeople.length > 2 ? 'text-xs' : 'text-sm md:text-base'}
                                rounded-lg shadow-sm border-b-2 ${person.border}
                                print:border
                                select-none group/item
                              `}
                            >
                              <span className="truncate px-1 print-text-sm">{person.name}</span>
                              
                              {/* Remove button (hidden on print) */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeEntry(key, idx);
                                }}
                                className="absolute -top-1 -right-1 md:opacity-0 group-hover/item:opacity-100 bg-white text-red-500 rounded-full w-4 h-4 flex items-center justify-center shadow-md hover:scale-110 transition-all border border-slate-100 z-10 no-print"
                                title="Quitar ficha"
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PuzzleCalendar;