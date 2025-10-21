import { useState, useEffect } from 'react';
import api from '../utils/api';

interface Props {
  plugin: any;
  onClose: () => void;
  onSave: () => void;
}

export default function PluginModal({ plugin, onClose, onSave }: Props) {
  const [formData, setFormData] = useState({
    name: '',
    display_name: '',
    description: '',
    version: '1.0.0',
    author_name: 'Clidekit',
    license: 'MIT',
    keywords: '',
    strict: false,
  });
  const [components, setComponents] = useState<any[]>([]);
  const [selectedComponents, setSelectedComponents] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComponents();

    if (plugin) {
      setFormData({
        name: plugin.name || '',
        display_name: plugin.display_name || '',
        description: plugin.description || '',
        version: plugin.version || '1.0.0',
        author_name: plugin.author_name || 'Clidekit',
        license: plugin.license || 'MIT',
        keywords: plugin.keywords ? JSON.parse(plugin.keywords).join(', ') : '',
        strict: plugin.strict === 1,
      });

      loadPluginComponents(plugin.id);
    }
  }, [plugin]);

  const loadComponents = async () => {
    try {
      const { data } = await api.get('/components?status=published');
      setComponents(data.components);
    } catch (error) {
      console.error('Failed to load components:', error);
    }
  };

  const loadPluginComponents = async (pluginId: number) => {
    try {
      const { data } = await api.get(`/plugins/${pluginId}`);
      setSelectedComponents(data.components.map((c: any) => c.id));
    } catch (error) {
      console.error('Failed to load plugin components:', error);
    }
  };

  const toggleComponent = (id: number) => {
    setSelectedComponents((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        keywords: formData.keywords.split(',').map((k) => k.trim()).filter(Boolean),
        componentIds: selectedComponents,
      };

      if (plugin) {
        await api.put(`/plugins/${plugin.id}`, payload);
      } else {
        await api.post('/plugins', payload);
      }

      onSave();
    } catch (error) {
      console.error('Failed to save:', error);
      alert('Failed to save plugin');
    } finally {
      setLoading(false);
    }
  };

  const groupedComponents = components.reduce((acc, comp) => {
    if (!acc[comp.type]) acc[comp.type] = [];
    acc[comp.type].push(comp);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-medium mb-4">{plugin ? 'Edit Plugin' : 'Create Plugin'}</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name (slug)</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
                placeholder="frontend-toolkit"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Display Name</label>
              <input
                type="text"
                value={formData.display_name}
                onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
                placeholder="Frontend Development Toolkit"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Version</label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Author</label>
              <input
                type="text"
                value={formData.author_name}
                onChange={(e) => setFormData({ ...formData, author_name: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">License</label>
              <input
                type="text"
                value={formData.license}
                onChange={(e) => setFormData({ ...formData, license: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Keywords (comma separated)</label>
            <input
              type="text"
              value={formData.keywords}
              onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
            />
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.strict}
                onChange={(e) => setFormData({ ...formData, strict: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 shadow-sm"
              />
              <span className="ml-2 text-sm text-gray-700">Strict mode</span>
            </label>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Select Components ({selectedComponents.length} selected)</h4>
            <div className="max-h-64 overflow-y-auto space-y-4 border rounded-md p-4">
              {Object.entries(groupedComponents).map(([type, comps]) => (
                <div key={type}>
                  <h5 className="font-medium text-sm text-gray-700 mb-2 capitalize">{type}s</h5>
                  <div className="space-y-1">
                    {comps.map((comp) => (
                      <label key={comp.id} className="flex items-center text-sm">
                        <input
                          type="checkbox"
                          checked={selectedComponents.includes(comp.id)}
                          onChange={() => toggleComponent(comp.id)}
                          className="rounded border-gray-300 text-blue-600 shadow-sm"
                        />
                        <span className="ml-2">{comp.name}</span>
                        <span className="ml-2 text-gray-500 text-xs">({comp.category})</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
