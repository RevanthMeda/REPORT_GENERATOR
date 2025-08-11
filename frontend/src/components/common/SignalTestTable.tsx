import React, { useState } from 'react';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import Button from './Button';

interface SignalTestRow {
  id: string;
  tag: string;
  description: string;
  type: string;
  source: string;
  result: string;
  pass: boolean;
  updated: boolean;
  comments: string;
}

interface SignalTestTableProps {
  title: string;
  data: SignalTestRow[];
  onDataChange: (data: SignalTestRow[]) => void;
}

const SignalTestTable: React.FC<SignalTestTableProps> = ({ title, data, onDataChange }) => {
  const [rows, setRows] = useState<SignalTestRow[]>(data.length > 0 ? data : [
    {
      id: '1',
      tag: 'AI_001',
      description: 'Level Transmitter',
      type: 'Analog Input',
      source: 'Field Device',
      result: '4-20mA',
      pass: true,
      updated: false,
      comments: ''
    }
  ]);

  const addRow = () => {
    const newRow: SignalTestRow = {
      id: Date.now().toString(),
      tag: '',
      description: '',
      type: '',
      source: '',
      result: '',
      pass: false,
      updated: false,
      comments: ''
    };
    const newRows = [...rows, newRow];
    setRows(newRows);
    onDataChange(newRows);
  };

  const removeRow = (id: string) => {
    const newRows = rows.filter(row => row.id !== id);
    setRows(newRows);
    onDataChange(newRows);
  };

  const updateRow = (id: string, field: keyof SignalTestRow, value: any) => {
    const newRows = rows.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    );
    setRows(newRows);
    onDataChange(newRows);
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={addRow}
          className="inline-flex items-center"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Add Row
        </Button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-blue-50">
            <tr>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                Tag No
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">
                Description
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                Type
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                Source
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                Result
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                Pass
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                Updated
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">
                Comments
              </th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rows.map((row, index) => (
              <tr key={row.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={row.tag}
                    onChange={(e) => updateRow(row.id, 'tag', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Tag"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) => updateRow(row.id, 'description', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Description"
                  />
                </td>
                <td className="px-3 py-2">
                  <select
                    value={row.type}
                    onChange={(e) => updateRow(row.id, 'type', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select</option>
                    <option value="Digital Input">Digital Input</option>
                    <option value="Digital Output">Digital Output</option>
                    <option value="Analog Input">Analog Input</option>
                    <option value="Analog Output">Analog Output</option>
                  </select>
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={row.source}
                    onChange={(e) => updateRow(row.id, 'source', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Source"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={row.result}
                    onChange={(e) => updateRow(row.id, 'result', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Result"
                  />
                </td>
                <td className="px-3 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={row.pass}
                    onChange={(e) => updateRow(row.id, 'pass', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </td>
                <td className="px-3 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={row.updated}
                    onChange={(e) => updateRow(row.id, 'updated', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={row.comments}
                    onChange={(e) => updateRow(row.id, 'comments', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Comments"
                  />
                </td>
                <td className="px-3 py-2 text-center">
                  {rows.length > 1 && (
                    <button
                      onClick={() => removeRow(row.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="px-6 py-3 bg-gray-50 text-right">
        <span className="text-sm text-gray-500">
          {rows.length} row{rows.length !== 1 ? 's' : ''} • 
          {rows.filter(r => r.pass).length} passed • 
          {rows.filter(r => !r.pass).length} failed
        </span>
      </div>
    </div>
  );
};

export default SignalTestTable;
