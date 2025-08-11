import React, { useState } from 'react';
import { PlusIcon, TrashIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';

interface SignalTestRow {
  id: string;
  [key: string]: any;
}

interface SignalTestTableProps {
  title: string;
  data: SignalTestRow[];
  onDataChange: (data: SignalTestRow[]) => void;
  type?: 'digital' | 'modbus-digital' | 'modbus-analog';
}

const SignalTestTable: React.FC<SignalTestTableProps> = ({
  title,
  data,
  onDataChange,
  type = 'digital'
}) => {
  const [pasteData, setPasteData] = useState('');
  const [showPasteModal, setShowPasteModal] = useState(false);

  // Define columns based on type
  const getColumns = () => {
    switch (type) {
      case 'digital':
        return [
          { key: 'sNo', label: 'S. No.', width: 'w-16' },
          { key: 'rackNo', label: 'Rack No.', width: 'w-24' },
          { key: 'modulePosition', label: 'Module Position', width: 'w-32' },
          { key: 'signalTag', label: 'Signal TAG', width: 'w-32' },
          { key: 'signalDescription', label: 'Signal Description', width: 'w-48' },
          { key: 'result', label: 'Result', width: 'w-24' },
          { key: 'punchItem', label: 'Punch Item', width: 'w-32' },
          { key: 'verifiedBy', label: 'Verified By', width: 'w-32' },
          { key: 'comment', label: 'Comment', width: 'w-48' }
        ];
      case 'modbus-digital':
        return [
          { key: 'address', label: 'Address', width: 'w-24' },
          { key: 'description', label: 'Description', width: 'w-48' },
          { key: 'tag', label: 'Tag', width: 'w-32' },
          { key: 'remarks', label: 'Remarks', width: 'w-48' },
          { key: 'result', label: 'Result', width: 'w-24' },
          { key: 'punchItem', label: 'Punch Item', width: 'w-32' },
          { key: 'verifiedBy', label: 'Verified By', width: 'w-32' },
          { key: 'comment', label: 'Comment', width: 'w-48' }
        ];
      case 'modbus-analog':
        return [
          { key: 'address', label: 'Address', width: 'w-24' },
          { key: 'description', label: 'Description', width: 'w-48' },
          { key: 'range', label: 'Range', width: 'w-32' },
          { key: 'tag', label: 'Tag', width: 'w-32' },
          { key: 'result', label: 'Result', width: 'w-24' },
          { key: 'punchItem', label: 'Punch Item', width: 'w-32' },
          { key: 'verifiedBy', label: 'Verified By', width: 'w-32' },
          { key: 'comment', label: 'Comment', width: 'w-48' }
        ];
      default:
        return [];
    }
  };

  const columns = getColumns();

  const addRow = () => {
    const newRow: SignalTestRow = {
      id: Date.now().toString(),
      ...columns.reduce((acc, col) => ({ ...acc, [col.key]: '' }), {})
    };
    
    if (type === 'digital') {
      newRow.sNo = (data.length + 1).toString();
    }
    
    onDataChange([...data, newRow]);
  };

  const removeRow = (id: string) => {
    const newData = data.filter(row => row.id !== id);
    // Renumber S.No for digital type
    if (type === 'digital') {
      newData.forEach((row, index) => {
        row.sNo = (index + 1).toString();
      });
    }
    onDataChange(newData);
  };

  const updateCell = (id: string, key: string, value: string) => {
    const newData = data.map(row =>
      row.id === id ? { ...row, [key]: value } : row
    );
    onDataChange(newData);
  };

  const handlePaste = () => {
    if (!pasteData.trim()) return;

    const lines = pasteData.trim().split('\n');
    const newRows: SignalTestRow[] = [];

    lines.forEach((line, index) => {
      const cells = line.split('\t');
      const newRow: SignalTestRow = {
        id: (Date.now() + index).toString()
      };

      columns.forEach((col, colIndex) => {
        if (col.key === 'sNo' && type === 'digital') {
          newRow[col.key] = (data.length + index + 1).toString();
        } else {
          newRow[col.key] = cells[colIndex] || '';
        }
      });

      newRows.push(newRow);
    });

    onDataChange([...data, ...newRows]);
    setPasteData('');
    setShowPasteModal(false);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-blue-50 border-b border-gray-200 flex items-center justify-between">
        <h4 className="text-md font-medium text-gray-900">{title}</h4>
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => setShowPasteModal(true)}
            className="inline-flex items-center px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
          >
            <ClipboardDocumentIcon className="h-4 w-4 mr-1" />
            Smart Paste
          </button>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            Add Row
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-blue-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${col.width}`}
                >
                  {col.label}
                </th>
              ))}
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-6 py-8 text-center text-gray-500">
                  No data. Click "Add Row" or "Smart Paste" to add entries.
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-2">
                      {col.key === 'result' ? (
                        <select
                          value={row[col.key] || ''}
                          onChange={(e) => updateCell(row.id, col.key, e.target.value)}
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-sm"
                        >
                          <option value="">Select</option>
                          <option value="PASS">PASS</option>
                          <option value="FAIL">FAIL</option>
                          <option value="N/A">N/A</option>
                        </select>
                      ) : col.key === 'sNo' && type === 'digital' ? (
                        <span className="text-sm text-gray-900">{row[col.key]}</span>
                      ) : (
                        <input
                          type="text"
                          value={row[col.key] || ''}
                          onChange={(e) => updateCell(row.id, col.key, e.target.value)}
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-sm"
                          placeholder={col.label}
                        />
                      )}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Smart Paste Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Smart Paste Data</h3>
            <p className="text-sm text-gray-600 mb-4">
              Paste tab-separated data from Excel or CSV. Each line will become a new row.
            </p>
            <textarea
              value={pasteData}
              onChange={(e) => setPasteData(e.target.value)}
              className="w-full h-40 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste your data here..."
            />
            <div className="flex justify-end space-x-3 mt-4">
              <button
                type="button"
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePaste}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Import Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignalTestTable;
